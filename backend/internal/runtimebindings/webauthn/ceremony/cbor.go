package ceremony

import (
	"crypto"
	"crypto/ecdh"
	"crypto/ecdsa"
	"crypto/ed25519"
	"crypto/elliptic"
	"encoding/binary"
	"errors"
	"math"
	"math/big"
	"unicode/utf8"

	domain "github.com/domainry/praxis-identity/internal/domain/webauthn"
)

const (
	maxCBORDepth = 16
	maxCBORItems = 256
	maxCBORBytes = 64 << 10
)

type ParsedCOSEPublicKey struct {
	Algorithm domain.COSEAlgorithm
	ECDSA     *ecdsa.PublicKey
	Ed25519   ed25519.PublicKey
	Raw       []byte
}

func ParseCOSEPublicKey(raw []byte) (ParsedCOSEPublicKey, error) {
	value, consumed, err := decodeCBORPrefix(raw, 0)
	if err != nil || consumed != len(raw) {
		return ParsedCOSEPublicKey{}, domain.ErrInvalid
	}
	return cosePublicKeyFromValue(value, raw)
}

func parseCOSEPublicKeyPrefix(raw []byte) (ParsedCOSEPublicKey, int, error) {
	value, consumed, err := decodeCBORPrefix(raw, 0)
	if err != nil {
		return ParsedCOSEPublicKey{}, 0, domain.ErrInvalid
	}
	key, err := cosePublicKeyFromValue(value, raw[:consumed])
	if err != nil {
		return ParsedCOSEPublicKey{}, 0, err
	}
	return key, consumed, nil
}

func cosePublicKeyFromValue(value any, raw []byte) (ParsedCOSEPublicKey, error) {
	coseMap, ok := value.(map[any]any)
	if !ok {
		return ParsedCOSEPublicKey{}, domain.ErrInvalid
	}
	kty, ok := cborInt64(coseMap[int64(1)])
	if !ok {
		return ParsedCOSEPublicKey{}, domain.ErrInvalid
	}
	algVal, ok := cborInt64(coseMap[int64(3)])
	if !ok {
		return ParsedCOSEPublicKey{}, domain.ErrInvalid
	}
	crv, ok := cborInt64(coseMap[int64(-1)])
	if !ok {
		return ParsedCOSEPublicKey{}, domain.ErrInvalid
	}
	algorithm := domain.COSEAlgorithm(algVal)
	rawCopy := append([]byte(nil), raw...)

	switch algorithm {
	case domain.COSEAlgorithmES256:
		if kty != 2 || crv != 1 {
			return ParsedCOSEPublicKey{}, domain.ErrInvalid
		}
		xBytes, okX := coseMap[int64(-2)].([]byte)
		yBytes, okY := coseMap[int64(-3)].([]byte)
		if !okX || !okY || len(xBytes) != 32 || len(yBytes) != 32 {
			return ParsedCOSEPublicKey{}, domain.ErrInvalid
		}
		uncompressed := make([]byte, 65)
		uncompressed[0] = 0x04
		copy(uncompressed[1:33], xBytes)
		copy(uncompressed[33:65], yBytes)
		if _, err := ecdh.P256().NewPublicKey(uncompressed); err != nil {
			return ParsedCOSEPublicKey{}, domain.ErrInvalid
		}
		publicKey := &ecdsa.PublicKey{
			Curve: elliptic.P256(),
			X:     new(big.Int).SetBytes(xBytes),
			Y:     new(big.Int).SetBytes(yBytes),
		}
		return ParsedCOSEPublicKey{Algorithm: domain.COSEAlgorithmES256, ECDSA: publicKey, Raw: rawCopy}, nil

	case domain.COSEAlgorithmEdDSA:
		if kty != 1 || crv != 6 {
			return ParsedCOSEPublicKey{}, domain.ErrInvalid
		}
		xBytes, okX := coseMap[int64(-2)].([]byte)
		if !okX || len(xBytes) != ed25519.PublicKeySize {
			return ParsedCOSEPublicKey{}, domain.ErrInvalid
		}
		return ParsedCOSEPublicKey{
			Algorithm: domain.COSEAlgorithmEdDSA,
			Ed25519:   append(ed25519.PublicKey(nil), xBytes...),
			Raw:       rawCopy,
		}, nil

	default:
		return ParsedCOSEPublicKey{}, domain.ErrInvalid
	}
}

func EncodeCOSEPublicKey(publicKey crypto.PublicKey) ([]byte, domain.COSEAlgorithm, error) {
	switch key := publicKey.(type) {
	case *ecdsa.PublicKey:
		if key == nil || key.Curve != elliptic.P256() || key.X == nil || key.Y == nil {
			return nil, 0, domain.ErrInvalid
		}
		xBytes := make([]byte, 32)
		yBytes := make([]byte, 32)
		key.X.FillBytes(xBytes)
		key.Y.FillBytes(yBytes)
		uncompressed := make([]byte, 65)
		uncompressed[0] = 0x04
		copy(uncompressed[1:33], xBytes)
		copy(uncompressed[33:65], yBytes)
		if _, err := ecdh.P256().NewPublicKey(uncompressed); err != nil {
			return nil, 0, domain.ErrInvalid
		}
		var encoded []byte
		encoded = appendCBORHeader(encoded, 5, 5)
		encoded = appendCBORInt(encoded, 1)
		encoded = appendCBORInt(encoded, 2)
		encoded = appendCBORInt(encoded, 3)
		encoded = appendCBORInt(encoded, int64(domain.COSEAlgorithmES256))
		encoded = appendCBORInt(encoded, -1)
		encoded = appendCBORInt(encoded, 1)
		encoded = appendCBORInt(encoded, -2)
		encoded = appendCBORBytes(encoded, xBytes)
		encoded = appendCBORInt(encoded, -3)
		encoded = appendCBORBytes(encoded, yBytes)
		return encoded, domain.COSEAlgorithmES256, nil

	case ed25519.PublicKey:
		if len(key) != ed25519.PublicKeySize {
			return nil, 0, domain.ErrInvalid
		}
		var encoded []byte
		encoded = appendCBORHeader(encoded, 5, 4)
		encoded = appendCBORInt(encoded, 1)
		encoded = appendCBORInt(encoded, 1)
		encoded = appendCBORInt(encoded, 3)
		encoded = appendCBORInt(encoded, int64(domain.COSEAlgorithmEdDSA))
		encoded = appendCBORInt(encoded, -1)
		encoded = appendCBORInt(encoded, 6)
		encoded = appendCBORInt(encoded, -2)
		encoded = appendCBORBytes(encoded, key)
		return encoded, domain.COSEAlgorithmEdDSA, nil

	default:
		return nil, 0, domain.ErrInvalid
	}
}

func decodeCBOR(data []byte) (any, error) {
	value, consumed, err := decodeCBORPrefix(data, 0)
	if err != nil {
		return nil, err
	}
	if consumed != len(data) {
		return nil, errors.New("trailing CBOR bytes")
	}
	return value, nil
}

func decodeCBORPrefix(data []byte, depth int) (any, int, error) {
	if depth > maxCBORDepth || len(data) == 0 || len(data) > maxCBORBytes {
		return nil, 0, errors.New("invalid CBOR input")
	}
	initial := data[0]
	major := initial >> 5
	additional := initial & 0x1f

	switch major {
	case 0:
		val, offset, err := readCBORArgument(data, additional)
		if err != nil {
			return nil, 0, err
		}
		if val > math.MaxInt64 {
			return val, offset, nil
		}
		return int64(val), offset, nil

	case 1:
		val, offset, err := readCBORArgument(data, additional)
		if err != nil {
			return nil, 0, err
		}
		if val > math.MaxInt64 {
			return nil, 0, errors.New("negative integer overflow")
		}
		return -1 - int64(val), offset, nil

	case 2:
		length, offset, err := readCBORArgument(data, additional)
		if err != nil || length > uint64(len(data)-offset) {
			return nil, 0, errors.New("truncated CBOR byte string")
		}
		out := append([]byte(nil), data[offset:offset+int(length)]...)
		return out, offset + int(length), nil

	case 3:
		length, offset, err := readCBORArgument(data, additional)
		if err != nil || length > uint64(len(data)-offset) {
			return nil, 0, errors.New("truncated CBOR text string")
		}
		raw := data[offset : offset+int(length)]
		if !utf8.Valid(raw) {
			return nil, 0, errors.New("invalid UTF-8 in CBOR text string")
		}
		return string(raw), offset + int(length), nil

	case 4:
		count, offset, err := readCBORArgument(data, additional)
		if err != nil || count > maxCBORItems {
			return nil, 0, errors.New("invalid CBOR array length")
		}
		result := make([]any, 0, int(count))
		pos := offset
		for range count {
			item, consumed, err := decodeCBORPrefix(data[pos:], depth+1)
			if err != nil {
				return nil, 0, err
			}
			result = append(result, item)
			pos += consumed
		}
		return result, pos, nil

	case 5:
		count, offset, err := readCBORArgument(data, additional)
		if err != nil || count > maxCBORItems {
			return nil, 0, errors.New("invalid CBOR map length")
		}
		result := make(map[any]any, int(count))
		pos := offset
		for range count {
			key, consumedKey, err := decodeCBORPrefix(data[pos:], depth+1)
			if err != nil {
				return nil, 0, err
			}
			pos += consumedKey
			switch key.(type) {
			case int64, uint64, string:
			default:
				return nil, 0, errors.New("unsupported CBOR map key type")
			}
			if _, duplicate := result[key]; duplicate {
				return nil, 0, errors.New("duplicate CBOR map key")
			}
			val, consumedVal, err := decodeCBORPrefix(data[pos:], depth+1)
			if err != nil {
				return nil, 0, err
			}
			pos += consumedVal
			result[key] = val
		}
		return result, pos, nil

	case 7:
		switch additional {
		case 20:
			return false, 1, nil
		case 21:
			return true, 1, nil
		case 22, 23:
			return nil, 1, nil
		default:
			return nil, 0, errors.New("unsupported CBOR simple value")
		}

	default:
		return nil, 0, errors.New("unsupported CBOR major type")
	}
}

func readCBORArgument(data []byte, additional byte) (uint64, int, error) {
	switch {
	case additional < 24:
		return uint64(additional), 1, nil
	case additional == 24:
		if len(data) < 2 {
			return 0, 0, errors.New("truncated CBOR uint8")
		}
		return uint64(data[1]), 2, nil
	case additional == 25:
		if len(data) < 3 {
			return 0, 0, errors.New("truncated CBOR uint16")
		}
		return uint64(binary.BigEndian.Uint16(data[1:3])), 3, nil
	case additional == 26:
		if len(data) < 5 {
			return 0, 0, errors.New("truncated CBOR uint32")
		}
		return uint64(binary.BigEndian.Uint32(data[1:5])), 5, nil
	case additional == 27:
		if len(data) < 9 {
			return 0, 0, errors.New("truncated CBOR uint64")
		}
		return binary.BigEndian.Uint64(data[1:9]), 9, nil
	default:
		return 0, 0, errors.New("indefinite-length or reserved CBOR argument")
	}
}

func cborInt64(value any) (int64, bool) {
	switch typed := value.(type) {
	case int64:
		return typed, true
	case uint64:
		if typed <= math.MaxInt64 {
			return int64(typed), true
		}
		return 0, false
	default:
		return 0, false
	}
}

func appendCBORHeader(dst []byte, major byte, value uint64) []byte {
	prefix := major << 5
	switch {
	case value < 24:
		return append(dst, prefix|byte(value))
	case value <= math.MaxUint8:
		return append(dst, prefix|24, byte(value))
	case value <= math.MaxUint16:
		dst = append(dst, prefix|25, 0, 0)
		binary.BigEndian.PutUint16(dst[len(dst)-2:], uint16(value))
		return dst
	case value <= math.MaxUint32:
		dst = append(dst, prefix|26, 0, 0, 0, 0)
		binary.BigEndian.PutUint32(dst[len(dst)-4:], uint32(value))
		return dst
	default:
		dst = append(dst, prefix|27, 0, 0, 0, 0, 0, 0, 0, 0)
		binary.BigEndian.PutUint64(dst[len(dst)-8:], value)
		return dst
	}
}

func appendCBORInt(dst []byte, value int64) []byte {
	if value >= 0 {
		return appendCBORHeader(dst, 0, uint64(value))
	}
	return appendCBORHeader(dst, 1, uint64(-1-value))
}

func appendCBORBytes(dst []byte, value []byte) []byte {
	dst = appendCBORHeader(dst, 2, uint64(len(value)))
	return append(dst, value...)
}

func appendCBORText(dst []byte, value string) []byte {
	dst = appendCBORHeader(dst, 3, uint64(len(value)))
	return append(dst, value...)
}
