# 使用 Praxis 账号登录自建系统

适合有服务端的企业 Web 应用。应用使用 OAuth 2.0 授权码和 PKCE（S256），取得用户资料后自行建立登录会话。纯前端、移动端需要搭配能保管密钥的后端。当前仅支持用户资料读取，不包含业务 API 权限、OIDC ID Token 或刷新令牌。

## 用示例完成第一次登录

1. 以有登录提供方配置权限的管理员进入 **企业管理 → 单点登录 → OAuth 应用 → 创建应用**。
2. 填入应用名称，回调地址填写 `http://127.0.0.1:18765/callback`。默认允许当前企业成员登录。勾选「仅指定成员或角色」后，至少选一项，满足任一项即可登录。
3. 复制 Client ID 和 Client Secret。密钥只显示一次，请存入服务端密钥管理系统。不要发到群聊、提交到代码库或放入前端。
4. 在本机使用 Python 3.10 或更高版本，进入 praxis-identity 仓库根目录，运行[登录示例](../examples/oauth_login.py)。程序会提示输入密钥，不需要安装依赖。

```sh
export PRAXIS_ORIGIN='http://127.0.0.1:31800'
export PRAXIS_CLIENT_ID='替换为创建时的 Client ID'
export PRAXIS_SCOPE='profile email'
python3 examples/oauth_login.py
```

5. 在浏览器打开 [示例应用](http://127.0.0.1:18765/)，登录 Praxis，核对应用名称和回调域名后选择「允许并登录」。成功后示例显示用户资料。拒绝时显示 Login declined。关闭示例请按 Ctrl+C。
6. 若未勾选邮箱，请将 PRAXIS_SCOPE 改为 `profile`。使用其他环境时，将 PRAXIS_ORIGIN 换成管理页「接入文档」显示的授权地址中协议、主机及端口部分。

示例只在本机监听，使用内存保存一次性请求。生产部署需使用 HTTPS、服务端会话存储、安全 Cookie 和应用自身的权限校验。登录成功后应新建会话并跳转到不含授权码的页面。

## 接入现有系统

每个应用登记一个完整回调地址，要求精确匹配，不能包含查询参数、片段、用户凭据或通配符。仅 localhost 和 127.0.0.1 可使用 HTTP。测试环境与生产环境请分别注册应用。

| 参数 | 配置值 |
| --- | --- |
| 授权地址 | `{PRAXIS_ORIGIN}/oauth2/authorize` |
| 令牌地址 | `{PRAXIS_ORIGIN}/oauth2/token` |
| 用户信息地址 | `{PRAXIS_ORIGIN}/oauth2/userinfo` |
| 客户端认证 | HTTP Basic，或表单中的 client_id、client_secret |
| 授权模式 | authorization_code |
| Scope | 与应用配置完全一致，`profile` 或 `profile email` |
| PKCE | S256 |

### 1. 将浏览器重定向到授权地址

每次发起登录时，分别使用 32 字节安全随机数生成 state 和 code_verifier，按 Base64URL 编码并去掉末尾等号。把两者绑定到发起登录的浏览器会话，在服务端保存。计算 `code_challenge = BASE64URL(SHA256(ASCII(code_verifier)))`，同样去掉末尾等号。

GET 请求的查询参数逐项做 URL 编码。下面换行仅用于展示。

```text
/oauth2/authorize?response_type=code
&client_id=CLIENT_ID
&redirect_uri=https%3A%2F%2Fapp.example.com%2Foauth%2Fcallback
&scope=profile%20email
&state=RANDOM_STATE
&code_challenge=CHALLENGE
&code_challenge_method=S256
```

用户有 5 分钟完成登录和授权。Praxis 在确认时检查企业、账号及成员或角色限制。应用无需调用控制台内部确认接口。

### 2. 处理回调并交换令牌

回调形如 `/oauth/callback?code=CODE&state=STATE`。拒绝授权时为 `?error=access_denied&state=STATE`。首先核对 state 与原会话一致并一次性消费，拒绝缺失、重复或不匹配的参数。遇到 error 时结束登录。授权码一次有效，在 60 秒内由服务端提交以下请求。

```http
POST /oauth2/token HTTP/1.1
Authorization: Basic BASE64(CLIENT_ID:CLIENT_SECRET)
Content-Type: application/x-www-form-urlencoded

grant_type=authorization_code&code=CODE&redirect_uri=https%3A%2F%2Fapp.example.com%2Foauth%2Fcallback&code_verifier=ORIGINAL_VERIFIER
```

Basic 使用标准 Base64。令牌响应示例如下。

```json
{"access_token":"ACCESS_TOKEN","token_type":"Bearer","expires_in":120,"scope":"profile email"}
```

### 3. 读取用户资料

```http
GET /oauth2/userinfo HTTP/1.1
Authorization: Bearer ACCESS_TOKEN
```

```json
{"sub":"opaque-subject","name":"张三","email":"zhang@example.com","login":"zhang@example.com"}
```

使用 Praxis 服务地址和 sub 作为外部身份唯一键。同一企业下同一成员的 sub 稳定。邮箱会变化，不能作为自动绑定已有账号的唯一依据。仅授权 profile 时不会返回 email 和 login。禁止将授权码、密钥和令牌写入日志。

## 运维和排错

在「管理」中可编辑访问范围、查看最近 100 条授权与操作记录、轮换密钥、停用及启用应用。删除前必须停用。编辑、轮换或停用都会使现有授权请求、授权码和访问令牌失效。轮换后立即更新服务端密钥。第三方系统已建立的本地会话由该系统负责注销。

| 现象 | 检查方法 |
| --- | --- |
| invalid_request | 检查回调地址、scope 顺序、state 和 PKCE 参数 |
| access_denied | 核对当前企业、成员和角色，或确认用户是否拒绝 |
| invalid_client | 核对 Client ID、密钥和启用状态 |
| invalid_grant | 重新发起登录，确认 verifier 正确，授权码未超时、未重复使用 |
| invalid_token | 令牌仅 120 秒有效，应用配置变化后需重新授权 |
| 未启用 OAuth 应用服务 | 检查下方部署配置与网关路由 |

部署管理员需将 PRAXIS_IDENTITY_OAUTH_ORIGIN 设为控制台对外地址，并加入 PRAXIS_IDENTITY_MANAGEMENT_ORIGINS。将 /oauth2/* 和 /api/identity-management/v1/* 路由到 Identity，保持控制台同源。各副本共享 Identity 数据库。内置 Grafana 等系统应用通过 PRAXIS_IDENTITY_OAUTH_CLIENTS_FILE 配置，在页面只读展示。自建应用直接写入企业应用注册表，创建后无需重启。

协议参考见 [RFC 7636](https://www.rfc-editor.org/rfc/rfc7636.html) 和 [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html)。
