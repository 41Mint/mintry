import { useState } from 'react';
import { topicDomains } from '../../data/skillPath';
import { useSkillTreeStore } from '../../store/skillTreeStore';
import type { TopicFields } from '../../store/skillTreeStore';
import { SKILL_TOPIC_DESCRIPTION_LIMIT, SKILL_TOPIC_DOMAIN_LIMIT, SKILL_TOPIC_NAME_LIMIT } from '../../utils/skillPathStorage';
import SearchableSelect from '../common/SearchableSelect';
import WorkspaceDialog from '../common/WorkspaceDialog';

export default function TopicEditor({ topicId, initial, hint, onSaved, onClose }: {
  topicId?: string;
  initial: TopicFields;
  hint?: string;
  onSaved: (id: string) => void;
  onClose: () => void;
}) {
  const { topics, saveTopic } = useSkillTreeStore();
  const domains = topicDomains(topics);
  const [fields, setFields] = useState(initial);
  const update = (values: Partial<TopicFields>) => setFields((current) => ({ ...current, ...values }));

  return <WorkspaceDialog title={topicId ? '编辑主题' : '添加主题'} action="保存主题" saveShortcut
    valid={Boolean(fields.name.trim() && fields.category.trim())} onClose={onClose}
    onSave={() => onSaved(saveTopic(fields, topicId))}>
    <label className="growth-field">主题名称<input className="workspace-input" autoFocus maxLength={SKILL_TOPIC_NAME_LIMIT}
      value={fields.name} onChange={(event) => update({ name: event.target.value })} /></label>
    <div className="growth-field">
      <SearchableSelect label="领域" placeholder="选择或填写领域" allowCustomValue customValueHint="可直接填写新领域。"
        maxLength={SKILL_TOPIC_DOMAIN_LIMIT} value={fields.category} onChange={(category) => update({ category })}
        options={domains.map((domain) => ({ id: domain, label: domain }))} />
    </div>
    <label className="growth-field">主题说明<textarea className="workspace-input" rows={3} maxLength={SKILL_TOPIC_DESCRIPTION_LIMIT}
      value={fields.description} onChange={(event) => update({ description: event.target.value })} /></label>
    {topics.some(({ id }) => id !== topicId) && <details className="growth-topic-references">
      <summary>可参考的主题</summary>
      <div role="group" aria-label="可参考的主题">
        {topics.filter(({ id }) => id !== topicId).map(({ id, name }) => <label key={id}>
          <input type="checkbox" checked={fields.prerequisites.includes(id)} onChange={(event) => {
            const refs = fields.prerequisites;
            update({ prerequisites: event.target.checked ? [...refs, id] : refs.filter((ref) => ref !== id) });
          }} />
          {name}
        </label>)}
      </div>
    </details>}
    {hint && <p className="knowledge-muted">{hint}</p>}
  </WorkspaceDialog>;
}
