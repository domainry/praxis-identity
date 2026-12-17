import { Building2, ChevronDown, ChevronRight, FolderTree, Search } from "lucide-react";
import React, { useRef,useState } from "react";
import type { Translator } from "../i18n";
import type { organizationTree } from "../organizations";
import { Button, Input } from "./ui";

type Directory = ReturnType<typeof organizationTree>;

export function OrganizationTree({ tree, current, select, i18n,move }: {
 move?(from:string,to:string):void;
  tree: Directory; current: string; select(id: string): void; i18n: Translator;
}) {
  const source=useRef("")
  const [hover,setHover]=useState<string>()
  function dropProps(to:string){
    if(!move)return {}
    return {
      onDragOver:(event:React.DragEvent)=>{if(source.current){event.preventDefault();event.dataTransfer.dropEffect="move";setHover(to)}},
      onDragLeave:()=>setHover(undefined),
      onDrop:(event:React.DragEvent)=>{event.preventDefault();if(source.current)move(source.current,to);setHover(undefined);source.current=""},
      "data-drop":hover===to?"active":undefined
    }
  }
  const [query, setQuery] = useState("");
  const [closed, setClosed] = useState(new Set<string>());
  const [shown, setShown] = useState(false);
  const term = query.trim().toLowerCase();
  const seen = new Set<string>();
  if (term) for (const { unit, parents } of tree.nodes) {
    if (![unit.name, unit.code, unit.organizationUnitId].some(text => text.toLowerCase().includes(term))) continue;
    seen.add(unit.organizationUnitId);
    parents.forEach(parent => seen.add(parent));
  }
  function pick(id: string) {
    select(id);
    setShown(false);
    if (!id) setQuery("");
  }
  function toggle(id: string) {
    const next = new Set(closed);
    if (next.has(id)) next.delete(id); else next.add(id);
    setClosed(next);
  }
  return <nav className="pi-org-tree pi-workspace" aria-label={i18n.text("orgDirectory")}>
    <h3><FolderTree size={16} />{i18n.text("orgDirectory")}</h3>
    {move&&<small>{i18n.locale==="zh-CN"?"拖到新上级，或拖到全部组织移至顶层。":"Drag to a parent or All to move to root."}</small>}
    <Button unstyled type="button" className="pi-org-toggle" aria-expanded={shown} onClick={() => setShown(!shown)}>
      <FolderTree size={16} /><span>{tree.byId.get(current)?.name ?? i18n.text("orgAll")}</span><ChevronDown size={16} />
    </Button>
    <div className="pi-org-browser" data-shown={shown}>
      <label className="pi-search"><Search size={15} /><Input type="search" unstyled aria-label={i18n.text("orgLocate")} placeholder={i18n.text("orgLocate")} value={query} onChange={e => setQuery(e.target.value)} /></label>
      <Button unstyled type="button" className="pi-org-pick" {...dropProps("")} aria-current={!current} onClick={() => pick("")}>
        <Building2 size={15} /><span>{i18n.text("orgAll")}</span><small>{tree.nodes.length}</small>
      </Button>
      <ul>
        {tree.nodes.map(({ unit, path, parents }) => {
          const id = unit.organizationUnitId;
          if (term ? !seen.has(id) : parents.some(parent => closed.has(parent))) return null;
          const hasChildren = tree.children.has(id);
          const expanded = !!term || !closed.has(id);
          return <li key={id} style={{ paddingInlineStart: Math.min(6, parents.length) * 15 }}>
            {hasChildren ? <Button unstyled type="button" className="pi-org-expand" disabled={!!term} aria-expanded={expanded}
              aria-label={i18n.text(expanded ? "orgCollapse" : "orgExpand") + " " + unit.name} onClick={() => toggle(id)}>
              {expanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
            </Button> : <span className="pi-org-leaf" />}
            <Button unstyled type="button" className="pi-org-pick" {...dropProps(id)} draggable={!!move&&unit.status==="active"}
              onDragStart={event=>{source.current=id;event.dataTransfer.setData("application/x-praxis-organization",id);event.dataTransfer.effectAllowed="move"}}
              onDragEnd={()=>{source.current="";setHover(undefined)}} aria-current={current === id} title={path + " · " + unit.code} onClick={() => pick(id)}>
              <span>{unit.name}</span>{unit.status === "disabled" && <small>{i18n.text("organizationDisabled")}</small>}
            </Button>
          </li>;
        })}
      </ul>
      {term && !seen.size && <p role="status">{i18n.text("organizationNoMatchesTitle")}</p>}
    </div>
  </nav>;
}
