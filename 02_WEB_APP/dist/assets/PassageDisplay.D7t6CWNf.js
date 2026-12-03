import{r as m,j as c}from"./vendor-react.CFYbzVF9.js";function d(r){return String(r??"").replace(/\\r\\n|\\r|\\n/g,`
`).replace(/\r\n?/g,`
`).trim()}function x(r,n=!1){let t=d(r);if(!t)return"";t=t.split(`
`).map(h=>h.replace(/[ \t]+$/g,"")).join(`
`).replace(/\n{3,}/g,`

`).trim();const e=/https?:\/\//i.test(t),s=/\s\/\/\s/.test(t),i=t.match(/(?<!\d)\s+\/\s+(?!\d)/g)??[],l=t.split(`
`).filter(h=>h.trim()),o=i.length>0?t.length/(i.length+1):t.length;return!e&&(s||n&&i.length>=2&&l.length<=Math.max(3,i.length)||i.length>=4&&o<=75)&&(t=t.replace(/\s*\/\/\s*/g,`

`).replace(/\s+\/\s+\/\s+/g,`

`).replace(/(?<!\d)\s+\/\s+(?!\d)/g,`
`).split(`
`).map(h=>h.replace(/^[ \t]+|[ \t]+$/g,"")).join(`
`).replace(/\n{3,}/g,`

`).trim()),t}const y=/^(?:\(?\s*(?:trích|theo|nguồn|in trong|tác giả|nxB|nhà xuất bản)|[—–-]{1,2}\s*[A-ZÀ-Ỹ])/i,N=/(?:^|[^\p{L}\p{N}])(?:lục bát|song thất|thất ngôn|ngũ ngôn|ca dao|ngâm khúc|bài thơ|đoạn thơ|khổ thơ|thi phẩm|thơ\s+(?:hiện đại|cổ điển|trữ tình|mới|tự do|đường luật|kháng chiến|dân gian))(?=$|[^\p{L}\p{N}])|^thơ$/iu,L=/(?:^|[^\p{L}\p{N}])(?:truyện|tiểu thuyết|ký|bút ký|tùy bút|tản văn|nghị luận|văn bản thông tin|phóng sự)(?=$|[^\p{L}\p{N}])/iu;function f(r){const n=String(r??"").trim();return!n||L.test(n)?!1:N.test(n)?!0:/(?:tuổi\s+thơ|ngây\s+thơ|ấu\s+thơ|hương\s+thơm|thảnh\s+thơi)/i.test(n)?!1:/(?:^|[^\p{L}\p{N}])thơ(?=$|[^\p{L}\p{N}])/iu.test(n)}function g(r,n=!1){const t=r.trim();return t?!!(y.test(t)||!n&&/^\([^()]{6,120}\)$/.test(t)&&/,/.test(t)):!1}function $(r,n){const t=f(n),e=r.split(`
`).map(a=>a.trim()).filter(a=>a&&!g(a));if(t)return e.length>=2&&(!e.some(u=>u.length>165)||e.length>=4);if(e.length<4||e.filter(a=>/^(?:câu\s+\d+|phần\s+[ivx\d]+|[A-D]\.\s)/i.test(a)).length>=Math.max(2,Math.floor(e.length*.3))||e.filter(a=>/^(?:[—–-]\s+\S|[A-ZÀ-Ỹ][A-ZÀ-Ỹ0-9\s]{1,22}:\s+\S)/.test(a)).length>=Math.max(2,Math.floor(e.length*.35)))return!1;const l=e.map(a=>a.length).sort((a,u)=>a-u),o=l[Math.floor(l.length/2)]??0,p=e.filter(a=>a.length<=68).length/e.length,h=l[l.length-1]??0;return o<=60&&p>=.72&&h<=105}function E(r,n=!1){if(!r.trim())return[];const t=r.split(/\n{2,}/).map(s=>s.split(`
`).map(i=>i.trim()).filter(Boolean)).filter(s=>s.length>0),e=[];for(let s=0;s<t.length;s++){const i=t[s],l=s===t.length-1;if(i.length===1&&l&&g(i[0],n)){e.push({lines:i,isCitation:!0});continue}if(l&&i.length>=2&&g(i[i.length-1],n)){e.push({lines:i.slice(0,i.length-1),isCitation:!1}),e.push({lines:[i[i.length-1]],isCitation:!0});continue}e.push({lines:i,isCitation:!1})}return e}function P(r){const n=[],t=/(\([^)]+\))/g;let e=0,s;for(;(s=t.exec(r))!==null;)s.index>e&&n.push(r.slice(e,s.index)),n.push(c.jsx("em",{className:"text-[#6B7D82]",children:s[0]},`dir-${s.index}`)),e=s.index+s[0].length;return e<r.length&&n.push(r.slice(e)),n.length?n:r}function k({content:r,genreHint:n,isDrama:t=!1,className:e=""}){const{isPoetry:s,blocks:i}=m.useMemo(()=>{const l=f(n),o=x(r,l);return{isPoetry:t?!1:$(o,n),blocks:E(o,t)}},[r,n,t]);return i.length===0?null:c.jsx("div",{"data-passage-mode":s?"poetry":t?"drama":"prose",className:`${s?"space-y-4":"space-y-3"} font-editorial text-[#12394D] ${e}`.trim(),children:i.map((l,o)=>l.isCitation?c.jsx("p",{className:"pt-0.5 text-right text-xs italic leading-relaxed text-[#5B6E75]",children:l.lines.join(" ")},`cit-${o}`):s?c.jsx("div",{"data-stanza-block":"true",className:"space-y-1.5",children:l.lines.map((p,h)=>c.jsx("p",{className:"break-words pl-4 -indent-4 text-[14px] leading-[1.68] sm:text-[15.5px] sm:leading-[1.78]",children:p},`line-${o}-${h}`))},`stanza-${o}`):t?c.jsx("div",{className:"space-y-2",children:l.lines.map((p,h)=>c.jsx("p",{className:"break-words text-[14.5px] leading-[1.82] sm:text-[15.5px] sm:leading-[1.85]",children:P(p)},`dline-${o}-${h}`))},`drama-${o}`):c.jsx("p",{className:"whitespace-pre-line break-words text-[14.5px] leading-[1.82] sm:text-[15.5px] sm:leading-[1.85]",children:l.lines.join(`
`)},`para-${o}`))})}export{k as P};
