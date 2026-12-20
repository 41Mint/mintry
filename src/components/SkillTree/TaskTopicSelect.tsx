import { useState } from 'react';
import { createPortal } from 'react-dom';
import type { SkillNodeDefinition } from '../../data/skillPath';
import { SKILL_TOPIC_NAME_LIMIT } from '../../utils/skillPathStorage';
import SearchableSelect from '../common/SearchableSelect';
import TopicEditor from './TopicEditor';

export default function TaskTopicSelect({ topics, value, onChange }: {
  topics: SkillNodeDefinition[];
  value: string;
  onChange: (id: string) => void;
}) {
  const [newName, setNewName] = useState<string>();
  const category = topics.find(({ id }) => id === value)?.category ?? '其他';
  return <>
    <SearchableSelect label="所属主题" placeholder="搜索或选择主题" value={value} onChange={onChange}
      options={topics.map(({ id, name, category, description }) => ({ id, label: name, fields: [category, description] }))}
      labelAction={(query) => <button type="button" className="knowledge-text-button"
        onClick={() => setNewName(query.length <= SKILL_TOPIC_NAME_LIMIT ? query : '')}>新建主题</button>} />
    {/* Keep the dialog outside the task form. Portal events still bubble through React. */}
    {newName !== undefined && createPortal(<div onSubmit={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}>
      <TopicEditor initial={{ name: newName, category, description: '', prerequisites: [] }}
        hint="保存后自动选中这个主题。即使取消添加任务，主题也会保留。"
        onSaved={onChange} onClose={() => setNewName(undefined)} />
    </div>, document.body)}
  </>;
}
