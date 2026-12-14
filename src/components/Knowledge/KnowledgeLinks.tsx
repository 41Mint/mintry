import { useEffect, useId, useRef, useState } from 'react';
import type { KnowledgeEntry } from '../../types';
import { useKnowledgeStore } from '../../store/knowledgeStore';
import { useWorkspaceStore } from '../../store/workspaceStore';
import { entryNames, normalizedName } from '../../utils/knowledge';
import InlineReveal from '../common/InlineReveal';
import SearchableSelect from '../common/SearchableSelect';
import KnowledgeEditor from './KnowledgeEditor';

export default function KnowledgeLinks({ logId, legacyPoints = [] }: { logId: string; legacyPoints?: string[] }) {
  const store = useKnowledgeStore();
  const loadKnowledge = store.loadKnowledge;
  const openEntry = useWorkspaceStore((state) => state.openEntry);
  const [open, setOpen] = useState(false);
  const [editorDraft, setEditorDraft] = useState<{ entry?: KnowledgeEntry } | null>(null);
  const [entryId, setEntryId] = useState('');
  const [note, setNote] = useState('');
  const [message, setMessage] = useState('');
  const formId = useId();
  const panelId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const editorTrigger = useRef<HTMLButtonElement | null>(null);
  useEffect(() => { loadKnowledge(); }, [loadKnowledge]);
  const links = store.logLinks.filter((link) => link.logId === logId);
  const categories = [...new Set(store.entries.map((entry) => entry.category))].sort((a, b) => a.localeCompare(b, 'zh-CN'));

  const execute = (action: () => void, notice = '关联已保存。点击词条名称可查看和补充。') => {
    try { action(); setMessage(notice); }
    catch (error) { setMessage(error instanceof Error ? error.message : '保存失败，请重试。'); }
  };
  const createLegacy = (name: string) => execute(() => {
    store.saveEntry({ title: name, aliases: [], category: '', content: '' }, { fromLog: { id: logId, note } });
  });
  const openEditor = (source: HTMLButtonElement, entry?: KnowledgeEntry) => {
    editorTrigger.current = source;
    setEditorDraft({ entry });
    setMessage('');
  };
  const closeEditor = (notice?: string) => {
    setEditorDraft(null);
    if (notice) setMessage(notice);
    window.requestAnimationFrame(() => editorTrigger.current?.focus());
  };

  return (
    <section className="log-link-section knowledge-log-links" aria-label="关联知识词条">
      {editorDraft && (
        <div className="workspace-editor-overlay">
          <section className="module-card knowledge-detail workspace-editor-sheet workspace-editor-wide" aria-label="词条编辑">
            <KnowledgeEditor entry={editorDraft.entry} categories={categories}
              initialLog={editorDraft.entry ? undefined : { id: logId, note }}
              onSave={() => {
                const creatingNew = !editorDraft.entry;
                if (creatingNew) setNote('');
                closeEditor(creatingNew ? '词条已保存并关联。点击词条名称可查看详情。' : '词条已更新。');
              }}
              onCancel={() => closeEditor()} />
          </section>
        </div>
      )}
      <div className="log-link-heading">
        <h3>关联知识词条{links.length > 0 ? `（${links.length}）` : ''}</h3>
        {!store.error && <button ref={trigger} type="button" className="workspace-button" aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          onClick={() => setOpen((current) => !current)}>{open ? '收起词条' : '关联词条'}</button>}
      </div>
      {store.error ? <p role="alert">{store.error}</p> : <>
        {links.length > 0 && <ul className="log-link-list">{links.map((link) => {
          const entry = store.entries.find((item) => item.id === link.entryId);
          return entry && <li key={link.id}>
            <a href={`#knowledge/${encodeURIComponent(entry.id)}`} onClick={(event) => { event.preventDefault(); openEntry(entry.id); }}>{entry.title}</a>
            {link.note && <span className="knowledge-muted">{link.note}</span>}
            <button type="button" className="knowledge-text-button" aria-label={`编辑词条 ${entry.title}`}
              onClick={(event) => openEditor(event.currentTarget, entry)}>编辑</button>
            <button type="button" className="knowledge-text-button" aria-label={`解除与${entry.title}的关联`}
              onClick={() => execute(() => store.unlinkLog(link.id))}>解除关联</button>
          </li>;
        })}</ul>}
        <InlineReveal id={panelId} open={open} trigger={trigger}>
          <div className="log-link-panel" onKeyDown={(event) => {
            if (event.key !== 'Escape' || event.nativeEvent.isComposing || event.defaultPrevented) return;
            event.stopPropagation();
            event.preventDefault();
            setOpen(false);
          }}>
            <SearchableSelect label="已有词条" placeholder="按词条名、别名或分类筛选"
              options={store.entries.map(({ id, title, aliases, category }) => ({ id, label: title, fields: [...aliases, category] }))}
              value={entryId} onChange={(id) => {
                setEntryId(id);
                setNote(links.find((link) => link.entryId === id)?.note ?? '');
              }} />
            <div className="log-link-field">
              <label htmlFor={`${formId}-note`}>关联说明（可选）</label>
              <input id={`${formId}-note`} className="workspace-input" value={note}
                onChange={(event) => setNote(event.target.value)} placeholder="例如：初次接触，见 PPU 小节" />
            </div>
            <div className="log-link-actions">
              <button type="button" className="note-button" disabled={!entryId || !store.isLoaded}
                onClick={() => execute(() => store.linkLog(entryId, logId, note))}>关联选中词条 / 更新说明</button>
              <button type="button" className="workspace-button" disabled={!store.isLoaded}
                onClick={(event) => openEditor(event.currentTarget)}>新建词条</button>
              <button type="button" className="workspace-button" onClick={() => setOpen(false)}>取消</button>
            </div>
            {legacyPoints.length > 0 && <div className="log-link-legacy">
              <p className="knowledge-muted">旧知识点文字保留原样。可选择下列内容建立词条关联：</p>
              {legacyPoints.map((point) => {
                const existing = store.entries.find((entry) => entryNames(entry).includes(normalizedName(point)));
                return <button type="button" className="knowledge-chip" key={point}
                  onClick={() => existing ? execute(() => store.linkLog(existing.id, logId, note)) : createLegacy(point)}>
                  {existing ? '关联已有：' : '创建并关联：'}{point}
                </button>;
              })}
            </div>}
          </div>
        </InlineReveal>
      </>}
      {message && <p role="status" className="knowledge-muted">{message}</p>}
    </section>
  );
}
