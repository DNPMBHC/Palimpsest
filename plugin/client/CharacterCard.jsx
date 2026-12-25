import React from 'react';

const fields = [
  ['身份与背景','这个角色是谁？哪些经历塑造了现在的性格？'],
  ['动机与价值取舍','遇到分歧时最看重什么？愿意为什么改变主意？'],
  ['性格与反差','例如平时寡言，聊起熟悉的话题会忍不住多说几句。'],
  ['关系与边界','你们如何称呼彼此？关系发展到哪一步？'],
  ['表达习惯','语速、用词、幽默感，以及认真讨论和闲聊的区别。'],
  ['场景与开场','可选。角色扮演开始时的地点、状态和未完成的事。'],
  ['对话示例','可选。写几句典型来回，示例只用于参考语气。'],
];

function section(text, label) {
  const heading = new RegExp('^## '+label+'[ \\t]*\\r?$','m').exec(text);
  if (!heading) return null;
  const start = heading.index + heading[0].length;
  const next = text.slice(start).search(/^#{1,2} /m);
  return { start, end: next < 0 ? text.length : start+next };
}

// Preserve the frontmatter and all free-form sections outside the edited field.
export default function CharacterCard({value,onChange}) {
  return <div style={{overflowY:'auto',flex:1,minHeight:0,padding:12,display:'grid',gap:12}}>
    <div className="plm-field-hint">按需填写，留空的部分不预设。自由文本可在原文中编辑。</div>
    {fields.map(([label,hint])=>{
      const pos = section(value,label);
      const current = pos ? value.slice(pos.start,pos.end).replace(/^\r?\n/,'').replace(/\n\n$/,'') : '';
      return <label key={label} className="plm-field">
        <span className="plm-field-label">{label}</span>
        <textarea className="plm-textarea" rows={2} placeholder={hint} value={current}
          onChange={e=>{
            const text = e.target.value;
            const before = pos ? value.slice(0,pos.start) : value.trimEnd()+'\n\n## '+label;
            onChange(before+'\n'+text+'\n\n'+(pos ? value.slice(pos.end) : ''));
          }}/>
      </label>;
    })}
  </div>;
}
