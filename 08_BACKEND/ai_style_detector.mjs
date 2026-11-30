const DEFAULT_AI_ESTIMATE_NOTE='Ước lượng dựa trên đặc điểm văn phong ngôn ngữ, chỉ mang tính tham khảo — giáo viên là người đánh giá cuối cùng.';

const TIER1_AI_CLICHES=[
 'không chỉ dừng lại ở',
 'một cách sâu sắc và tinh tế',
 'sâu sắc và tinh tế',
 'góp phần làm nổi bật',
 'tóm lại, có thể khẳng định',
 'tóm lại có thể khẳng định',
 'trong kho tàng văn học',
 'mang giá trị nhân văn sâu sắc',
 'giá trị nhân văn sâu sắc',
 'để lại dấu ấn sâu đậm',
 'khẳng định tài năng nghệ thuật',
 'tài năng nghệ thuật bậc thầy',
 'bức tranh toàn cảnh',
 'khắc họa thành công bức tranh',
 'khắc họa một cách sống động',
 'không thể không nhắc đến',
 'không thể không kể đến',
 'tất cả đã hòa quyện',
 'hòa quyện tạo nên',
 'biểu tượng bất tử',
 'biểu tượng bất diệt',
 'xuyên suốt tác phẩm',
 'xuyên suốt đoạn thơ',
 'qua lăng kính nghệ thuật',
 'làm say đắm lòng người',
 'khơi gợi trong lòng người đọc',
];

const TIER2_DISCOURSE_TRANSITIONS=[
 'thứ nhất',
 'thứ hai',
 'thứ ba',
 'bên cạnh đó',
 'hơn nữa',
 'không những thế',
 'ngoài ra',
 'một mặt',
 'mặt khác',
 'nhìn chung',
 'tóm lại',
 'tổng kết lại',
 'nói cách khác',
 'từ đó cho thấy',
 'qua đó ta thấy',
 'qua đó khẳng định',
 'đặc biệt là',
 'có thể thấy rằng',
 'có thể nói rằng',
];

const HUMAN_VOICE_PHRASES=[
 'theo em',
 'em thấy',
 'em nghĩ',
 'em cảm nhận',
 'em ấn tượng',
 'em rất thích',
 'bản thân em',
 'riêng em',
 'với em',
 'em cho rằng',
 'khi đọc đến',
];

const HUMAN_COLLOQUIAL_PHRASES=[
 'thực sự',
 'thật ra',
 'kiểu như',
 'rất là',
 'khá là',
 'hơi bị',
 'mình thấy',
 'cũng có chút',
];

function escapeRegex(s){
 return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
}

function findMatchedPhrases(lowerText,phrases){
 const matched=[];
 for(const phrase of phrases){
  if(lowerText.includes(phrase)){
   matched.push(phrase);
  }
 }
 return matched;
}

function countPhraseOccurrences(lowerText,phrases){
 let total=0;
 const matched=[];
 for(const phrase of phrases){
  const re=new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegex(phrase)}(?![\\p{L}\\p{N}])`,'giu');
  const hits=lowerText.match(re);
  if(hits&&hits.length>0){
   total+=hits.length;
   matched.push(phrase);
  }
 }
 return {total,matched};
}

function stdDev(nums){
 if(nums.length<2)return 0;
 const mean=nums.reduce((a,b)=>a+b,0)/nums.length;
 const variance=nums.reduce((sum,v)=>sum+(v-mean)**2,0)/nums.length;
 return Math.sqrt(variance);
}

function clamp(num,min,max){
 return Math.max(min,Math.min(max,num));
}

function cleanTextList(list,maxItems,maxLen=220){
 if(!Array.isArray(list))return [];
 const seen=new Set();
 const out=[];
 for(const item of list){
  if(typeof item!=='string'&&typeof item!=='number')continue;
  const s=String(item).trim().slice(0,maxLen).trim();
  if(!s)continue;
  const key=s.toLowerCase();
  if(seen.has(key))continue;
  seen.add(key);
  out.push(s);
  if(out.length>=maxItems)break;
 }
 return out;
}

export function analyzeVietnameseAiStyle(studentAnswer,{violationsCount=0}={}){
 const raw=String(studentAnswer??'').replace(/\r\n/g,'\n').trim();
 const words=raw?raw.split(/\s+/).filter(Boolean):[];
 const wordCount=words.length;

 const sentenceSegments=raw
  ?raw.split(/(?<!\d)[.!?…]+(?=\s|$)|\n+/)
   .map(s=>s.trim())
   .filter(Boolean)
  :[];
 const meaningfulSentences=sentenceSegments.filter(s=>s.split(/\s+/).filter(Boolean).length>=2);
 const sentenceCount=meaningfulSentences.length;
 const sentenceLengths=meaningfulSentences.map(s=>s.split(/\s+/).filter(Boolean).length);
 const avgSentenceWords=sentenceCount>0
  ?Number((sentenceLengths.reduce((a,b)=>a+b,0)/sentenceCount).toFixed(1))
  :0;
 const sentenceLengthCV=(sentenceCount>=3&&avgSentenceWords>0)
  ?stdDev(sentenceLengths)/avgSentenceWords
  :null;

 const paragraphs=raw
  ?raw.split(/\n+/)
   .map(p=>p.trim())
   .filter(p=>p.split(/\s+/).filter(Boolean).length>=2)
  :[];
 const paragraphCount=paragraphs.length;
 const paragraphLengths=paragraphs.map(p=>p.split(/\s+/).filter(Boolean).length);
 const avgParagraphWords=paragraphCount>0
  ?paragraphLengths.reduce((a,b)=>a+b,0)/paragraphCount
  :0;
 const paragraphBalanceCV=(paragraphCount>=3&&avgParagraphWords>0)
  ?stdDev(paragraphLengths)/avgParagraphWords
  :null;

 // 1. Markdown & copy-paste residue
 const boldMarkdown=(raw.match(/\*\*[^*\n]{2,90}\*\*/g)??[]).length;
 const markdownHeading=(raw.match(/^\s*#{1,4}\s+\S/gm)??[]).length;
 const bulletList=(raw.match(/^\s*(?:[-*•])\s+(?:\*\*)?\S/gm)??[]).length;
 const numberedHeading=(raw.match(/^\s*\d+[.)]\s+(?:\*\*[^*\n]+\*\*|[^:\n]{3,48}:)/gm)??[]).length;
 const emDashCount=(raw.match(/\u2014/g)??[]).length;

 const formattingHitCount=(boldMarkdown>0?1:0)
  +(markdownHeading>0?1:0)
  +(bulletList>=3?1:0)
  +(numberedHeading>=2?1:0)
  +(emDashCount>=3?1:0);
 const hasFormattingResidue=boldMarkdown>=1
  ||markdownHeading>=1
  ||bulletList>=3
  ||numberedHeading>=2
  ||emDashCount>=3;

 let formattingScore=0;
 if(boldMarkdown>=2)formattingScore+=22;
 else if(boldMarkdown===1)formattingScore+=14;
 if(markdownHeading>=1)formattingScore+=18;
 if(bulletList>=3)formattingScore+=14;
 if(numberedHeading>=2)formattingScore+=14;
 if(emDashCount>=3)formattingScore+=10;
 formattingScore=clamp(formattingScore,0,42);

 // 2. Vietnamese LLM cliché lexicon & symmetry
 const lower=raw.toLowerCase();
 const tier1Matches=findMatchedPhrases(lower,TIER1_AI_CLICHES);
 const tier2Info=countPhraseOccurrences(lower,TIER2_DISCOURSE_TRANSITIONS);
 const tier2DensityPer100=wordCount>0?(tier2Info.total*100)/wordCount:0;
 const parallelismCount=(raw.match(/không chỉ[^.!?\n]{2,70}mà còn/gi)??[]).length
  +(raw.match(/vừa[^.!?\n]{2,50}vừa/gi)??[]).length;
 const aiPhraseCount=tier1Matches.length+tier2Info.total;

 let clichéScore=clamp(tier1Matches.length*10,0,34);
 if(tier2Info.total>=3&&tier2DensityPer100>=4.5){
  clichéScore+=24;
 }else if(tier2Info.total>=2&&tier2DensityPer100>=3.2){
  clichéScore+=16;
 }else if(tier2Info.total>=3){
  clichéScore+=12;
 }else if(tier2Info.total===2){
  clichéScore+=6;
 }
 if(parallelismCount>=2&&wordCount<250){
  clichéScore+=10;
 }

 // 3. Burstiness & structural symmetry
 let rhythmScore=0;
 if(sentenceCount>=4&&sentenceLengthCV!==null){
  if(sentenceLengthCV<0.22)rhythmScore+=18;
  else if(sentenceLengthCV<0.28)rhythmScore+=14;
  else if(sentenceLengthCV<0.35)rhythmScore+=8;
 }
 if(paragraphCount>=3&&paragraphBalanceCV!==null&&paragraphBalanceCV<0.22){
  rhythmScore+=10;
 }

 // 4. Human counter-signals
 const voiceMatches=findMatchedPhrases(lower,HUMAN_VOICE_PHRASES);
 const colloquialMatches=findMatchedPhrases(lower,HUMAN_COLLOQUIAL_PHRASES);
 const hasHighBurstiness=sentenceLengthCV!==null&&sentenceLengthCV>=0.45&&sentenceCount>=4;
 const hasMicroImperfection=/[a-zà-ỹ][,;][a-zà-ỹ]/i.test(raw)||/\.{3}/.test(raw);

 const humanSignals=[];
 if(voiceMatches.length>0){
  humanSignals.push(`Có giọng điệu chủ thể tự nhiên ("${voiceMatches.slice(0,2).join('", "')}")`);
 }
 if(hasHighBurstiness){
  humanSignals.push(`Nhịp câu linh hoạt, biến thiên tự nhiên (CV=${sentenceLengthCV.toFixed(2)})`);
 }
 if(colloquialMatches.length>0||hasMicroImperfection){
  const label=colloquialMatches.length>0
   ?`Diễn đạt gần gũi lứa tuổi học sinh ("${colloquialMatches[0]}")`
   :'Có nét ngắt nhịp/chính tả tự nhiên của người viết tay';
  humanSignals.push(label);
 }

 let humanDeduction=0;
 if(voiceMatches.length>0)humanDeduction+=8;
 if(hasHighBurstiness)humanDeduction+=8;
 if(colloquialMatches.length>0||hasMicroImperfection)humanDeduction+=6;
 humanDeduction=clamp(humanDeduction,0,20);
 if(hasFormattingResidue){
  humanDeduction=Math.round(humanDeduction*0.5);
 }

 let stylometryPercent=clamp(Math.round(10+formattingScore+clichéScore+rhythmScore-humanDeduction),0,100);
 if(wordCount<45&&!hasFormattingResidue&&(tier1Matches.length+tier2Info.total)<3){
  stylometryPercent=Math.min(stylometryPercent,48);
 }

 let confidence='Cao';
 if(wordCount<45){
  confidence=hasFormattingResidue&&wordCount>=25?'Trung bình':'Thấp';
 }else if(wordCount<120){
  confidence='Trung bình';
 }

 const aiSignals=[];
 if(hasFormattingResidue){
  const parts=[];
  if(boldMarkdown>0)parts.push(`${boldMarkdown} cụm **in đậm** Markdown`);
  if(markdownHeading>0)parts.push(`${markdownHeading} tiêu đề Markdown #`);
  if(bulletList>=3)parts.push(`${bulletList} gạch đầu dòng`);
  if(numberedHeading>=2)parts.push(`${numberedHeading} mục đánh số có dấu ":"`);
  if(emDashCount>=3)parts.push(`${emDashCount} dấu gạch ngang dài (—)`);
  aiSignals.push(`Còn dấu vết định dạng sao chép từ AI (${parts.join(', ')})`);
 }
 if(tier1Matches.length>0){
  aiSignals.push(`Lặp cụm sáo ngữ AI thường gặp: "${tier1Matches.slice(0,2).join('", "')}"`);
 }
 if(tier2Info.total>=2&&(tier2DensityPer100>=3.0||tier2Info.total>=3)){
  aiSignals.push(`Mật độ từ nối chuyển đoạn công thức cao ("${tier2Info.matched.slice(0,3).join('", "')}")`);
 }
 if(sentenceCount>=4&&sentenceLengthCV!==null&&sentenceLengthCV<0.30){
  aiSignals.push(`Độ dài các câu đồng đều bất thường (CV=${sentenceLengthCV.toFixed(2)})`);
 }else if(paragraphCount>=3&&paragraphBalanceCV!==null&&paragraphBalanceCV<0.22){
  aiSignals.push(`Các đoạn văn cân đối máy móc theo khuôn mẫu (CV đoạn=${paragraphBalanceCV.toFixed(2)})`);
 }
 if(parallelismCount>=2&&aiSignals.length<4){
  aiSignals.push('Lặp cấu trúc song hành đối xứng ("không chỉ... mà còn...", "vừa... vừa...")');
 }

 return {
  wordCount,
  sentenceCount,
  paragraphCount,
  avgSentenceWords,
  sentenceLengthCV,
  paragraphBalanceCV,
  boldMarkdown,
  markdownHeading,
  bulletList,
  numberedHeading,
  emDashCount,
  formattingHitCount,
  formattingScore,
  hasFormattingResidue,
  tier1Matches,
  tier2Matches:tier2Info.matched,
  tier2Total:tier2Info.total,
  tier2DensityPer100:Number(tier2DensityPer100.toFixed(2)),
  parallelismCount,
  aiPhraseCount,
  stylometryPercent,
  confidence,
  aiSignals:aiSignals.slice(0,4),
  humanSignals:humanSignals.slice(0,2),
  violationsCount:Number(violationsCount)||0,
 };
}

export function formatStylometryPromptBlock(analysis){
 if(!analysis)return '';
 const cvText=analysis.sentenceLengthCV===null?'chưa đủ câu (>=3 câu)':analysis.sentenceLengthCV.toFixed(2);
 const formatParts=[];
 if(analysis.boldMarkdown>0)formatParts.push(`**in đậm** x${analysis.boldMarkdown}`);
 if(analysis.markdownHeading>0)formatParts.push(`tiêu đề # x${analysis.markdownHeading}`);
 if(analysis.bulletList>0)formatParts.push(`gạch đầu dòng x${analysis.bulletList}`);
 if(analysis.numberedHeading>0)formatParts.push(`mục đánh số ":" x${analysis.numberedHeading}`);
 if(analysis.emDashCount>0)formatParts.push(`dấu — x${analysis.emDashCount}`);
 const formatLine=analysis.hasFormattingResidue
  ?`CÓ dấu vết Markdown/sao chép AI (${formatParts.join(', ')})`
  :(formatParts.length?`ít/không rõ (${formatParts.join(', ')})`:'Không có');
 const clichéLine=analysis.tier1Matches.length||analysis.tier2Matches.length
  ?[
   analysis.tier1Matches.length?`Cụm AI mạnh (${analysis.tier1Matches.length}): "${analysis.tier1Matches.slice(0,4).join('", "')}"`:'',
   analysis.tier2Matches.length?`Từ nối công thức (${analysis.tier2Total} lượt, ${analysis.tier2DensityPer100}/100 từ): "${analysis.tier2Matches.slice(0,4).join('", "')}"`:'',
  ].filter(Boolean).join(' | ')
  :'Không phát hiện cụm sáo ngữ AI điển hình';
 const humanLine=analysis.humanSignals.length
  ?analysis.humanSignals.join('; ')
  :'Chưa rõ dấu hiệu tự thuật/cảm xúc cá nhân';

 return '--- CHỈ SỐ VĂN PHONG ĐỊNH LƯỢNG (HỆ THỐNG ĐO TỰ ĐỘNG) ---\n'
  +`- Quy mô bài viết: ${analysis.wordCount} từ, ${analysis.sentenceCount} câu (trung bình ${analysis.avgSentenceWords} từ/câu), ${analysis.paragraphCount} đoạn.\n`
  +`- Biến thiên độ dài câu (CV): ${cvText} (CV < 0.28: đều kiểu máy; CV >= 0.45: nhịp tự nhiên).\n`
  +`- Định dạng Markdown / dấu —: ${formatLine}.\n`
  +`- Cụm từ rập khuôn: ${clichéLine}.\n`
  +`- Dấu hiệu tự nhiên của học sinh: ${humanLine}.\n`
  +`- Điểm định lượng sơ bộ: ${analysis.stylometryPercent}% (độ tin cậy thống kê: ${analysis.confidence}).\n`
  +`- Cảnh báo chuyển tab trong phòng: ${analysis.violationsCount} lần (LƯU Ý: chuyển tab chỉ là bối cảnh tham khảo, TUYỆT ĐỐI không dùng riêng việc chuyển tab để kết luận là AI).\n`
  +'--- HẾT CHỈ SỐ ĐỊNH LƯỢNG ---';
}

export function calibrateAiStyleEstimate(llmEstimate,analysis){
 if(!llmEstimate||typeof llmEstimate!=='object')return null;
 const rawPct=Number(llmEstimate.percent);
 if(!Number.isFinite(rawPct))return null;
 const llmPercent=clamp(Math.round(rawPct),0,100);
 if(!analysis)return llmEstimate;

 let calibrated;
 if(analysis.wordCount<45){
  if(!analysis.hasFormattingResidue&&analysis.aiPhraseCount<2){
   calibrated=Math.round(llmPercent*0.72+analysis.stylometryPercent*0.28);
   calibrated=Math.min(calibrated,55);
  }else{
   calibrated=Math.round(llmPercent*0.78+analysis.stylometryPercent*0.22);
  }
 }else{
  calibrated=Math.round(llmPercent*0.72+analysis.stylometryPercent*0.28);
 }

 if(analysis.formattingHitCount>=2){
  calibrated=Math.max(calibrated,62);
 }

 if(!analysis.hasFormattingResidue
  &&analysis.tier1Matches.length===0
  &&analysis.humanSignals.length>=2
  &&analysis.stylometryPercent<=25
  &&llmPercent<=60){
  calibrated=Math.min(calibrated,35);
 }

 const percent=clamp(Math.round(calibrated),0,100);
 const level=percent<=25?'Thấp':percent<=55?'Trung bình':percent<=79?'Cao':'Rất cao';

 let confidence;
 const llmConf=['Thấp','Trung bình','Cao'].includes(llmEstimate.confidence)
  ?llmEstimate.confidence
  :'';
 if(analysis.wordCount<45&&!analysis.hasFormattingResidue){
  confidence='Thấp';
 }else if(analysis.wordCount<45&&analysis.hasFormattingResidue){
  confidence=llmConf==='Thấp'?'Thấp':'Trung bình';
 }else{
  confidence=llmConf||analysis.confidence;
 }

 const mergedSignals=cleanTextList([
  ...(Array.isArray(llmEstimate.signals)?llmEstimate.signals:[]),
  ...(analysis.aiSignals??[]),
 ],4,220);

 const mergedHumanSignals=cleanTextList([
  ...(Array.isArray(llmEstimate.humanSignals)?llmEstimate.humanSignals:[]),
  ...(analysis.humanSignals??[]),
 ],2,220);

 let note=typeof llmEstimate.note==='string'&&llmEstimate.note.trim()
  ?llmEstimate.note.trim().slice(0,280).trim()
  :DEFAULT_AI_ESTIMATE_NOTE;
 if(analysis.wordCount<45&&!note.toLowerCase().includes('ngắn')){
  const suffix=' Bài viết ngắn (<45 từ) nên độ tin cậy ước lượng thấp hơn.';
  note=(note.length+suffix.length<=280)?`${note}${suffix}`:note;
 }

 return {
  percent,
  level,
  confidence,
  signals:mergedSignals,
  humanSignals:mergedHumanSignals,
  metrics:{
   wordCount:analysis.wordCount,
   sentenceCount:analysis.sentenceCount,
   burstinessCv:analysis.sentenceLengthCV===null
    ?null
    :Number(analysis.sentenceLengthCV.toFixed(2)),
   aiPhraseCount:analysis.aiPhraseCount,
   hasFormattingResidue:analysis.hasFormattingResidue,
   stylometryPercent:analysis.stylometryPercent,
  },
  note,
 };
}
