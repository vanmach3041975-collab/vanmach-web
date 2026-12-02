const DEFAULT_AI_ESTIMATE_NOTE='Ước lượng dựa trên đặc điểm văn phong ngôn ngữ, chỉ mang tính tham khảo — giáo viên là người đánh giá cuối cùng.';

const TIER1_AI_CLICHES=[
 // Strong literary AI clichés (both formatted & clean plain-prose)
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
 // Clean-prose ChatGPT/Gemini/Claude Vietnamese literature idioms
 'tác giả đã khéo léo',
 'nhà văn đã khéo léo',
 'nhà thơ đã khéo léo',
 'sự kết hợp hài hòa',
 'khắc họa rõ nét',
 'khắc họa chân thực',
 'khắc họa sâu sắc',
 'thể hiện rõ nét',
 'làm nổi bật lên',
 'mang đến cho người đọc',
 'đem lại cho người đọc',
 'tạo nên một bức tranh',
 'vẽ nên một bức tranh',
 'bức tranh thiên nhiên',
 'hiện lên đầy sống động',
 'giàu tính biểu cảm',
 'giá trị nghệ thuật đặc sắc',
 'thành công trong việc',
 'điểm nhấn đặc sắc',
 'chính sự kết hợp',
 'chính điều này đã',
 'tất cả đã tạo nên',
 'từ những chi tiết trên',
 'qua những vần thơ',
 'qua ngòi bút tài hoa',
 'ngòi bút tài hoa của',
 'tấm lòng nhân đạo sâu sắc',
 'khơi gợi cảm xúc',
 'chạm đến trái tim người đọc',
 'mang đậm dấu ấn',
 'cấu trúc chặt chẽ',
 'tạo nên chiều sâu',
 'vẽ ra trước mắt người đọc',
 'là minh chứng rõ nét',
 'qua hình tượng nhân vật',
 'không chỉ mang ý nghĩa',
 'mà còn là lời khẳng định',
 'giúp người đọc cảm nhận sâu sắc',
 'vẻ đẹp tâm hồn cao quý',
 'tinh thần lạc quan cách mạng',
 'chất thơ bay bổng',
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
 'chính vì vậy',
 'không chỉ vậy',
 'hơn thế nữa',
 'tuy nhiên',
 'từ đó',
 'qua đó',
 'đồng thời',
 'bên cạnh việc',
 'có thể thấy',
 'giàu sức gợi',
 'giàu giá trị nhân đạo',
 'dư âm sâu lắng',
 'phản ánh chân thực',
 'thông qua hình ảnh',
 'không chỉ thể hiện',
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
 'thật ra',
 'kiểu như',
 'rất là',
 'khá là',
 'hơi bị',
 'mình thấy',
 'cũng có chút',
];

const CRITERIA_KEYS=[
 'prosePolish',
 'structureFormula',
 'aiLexicon',
 'rhythmUniformity',
 'lackOfPersonalVoice',
 'llmSelfMatch',
];

function escapeRegex(s){
 return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
}

function findMatchedPhrases(lowerText,phrases){
 const matched=[];
 for(const phrase of phrases){
  const re=new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegex(phrase)}(?![\\p{L}\\p{N}])`,'iu');
  if(re.test(lowerText)){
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

function sanitizeTelemetry(rawTelemetry){
 if(!rawTelemetry||typeof rawTelemetry!=='object'||Array.isArray(rawTelemetry))return null;
 const nonNegInt=v=>{
  const n=Number(v);
  return Number.isFinite(n)&&n>0?Math.min(1000000,Math.round(n)):0;
 };
 const pastedEvents=nonNegInt(rawTelemetry.pastedEvents);
 const pastedChars=nonNegInt(rawTelemetry.pastedChars);
 const maxBurstChars=nonNegInt(rawTelemetry.maxBurstChars);
 const editCount=nonNegInt(rawTelemetry.editCount);
 const activeSeconds=nonNegInt(rawTelemetry.activeSeconds);
 if(pastedEvents===0&&pastedChars===0&&maxBurstChars===0&&editCount===0&&activeSeconds===0){
  return null;
 }
 return {pastedEvents,pastedChars,maxBurstChars,editCount,activeSeconds};
}

function normalizeCriteria(rawCriteria){
 if(!rawCriteria||typeof rawCriteria!=='object'||Array.isArray(rawCriteria))return null;
 const out={};
 let count=0;
 for(const key of CRITERIA_KEYS){
  const raw=rawCriteria[key];
  const n=(typeof raw==='number'||(typeof raw==='string'&&raw.trim()!==''))?Number(raw):NaN;
  if(Number.isFinite(n)){
   out[key]=clamp(Math.round(n),0,100);
   count++;
  }
 }
 return count===CRITERIA_KEYS.length?out:null;
}

export function analyzeVietnameseAiStyle(studentAnswer,{violationsCount=0,telemetry=null}={}){
 const raw=String(studentAnswer??'').replace(/\r\n/g,'\n').trim();
 const words=raw?raw.split(/\s+/).filter(Boolean):[];
 const wordCount=words.length;

 const sentenceProtected=raw.replace(/\b(GS|PGS|TS|ThS|BS|KS|TP|NXB|tr|v\.v|Jr|Sr|Mr|Mrs|Dr)\./gi,'$1\u0000');
 const sentenceSegments=sentenceProtected
  ?sentenceProtected.split(/(?<!\d)[.!?…]+(?=\s|$)|\n+/)
   .map(s=>s.replaceAll('\u0000','.').trim())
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

 // 2. Vietnamese LLM cliché lexicon & clean-prose signals
 const lower=raw.toLowerCase();
 const tier1Matches=findMatchedPhrases(lower,TIER1_AI_CLICHES);
 const tier2Info=countPhraseOccurrences(lower,TIER2_DISCOURSE_TRANSITIONS);
 const tier2DensityPer100=wordCount>0?(tier2Info.total*100)/wordCount:0;
 const parallelismCount=(raw.match(/không chỉ[^.!?\n]{2,70}mà còn/gi)??[]).length
  +(raw.match(/vừa[^.!?\n]{2,50}vừa/gi)??[]).length;
 const aiPhraseCount=tier1Matches.length+tier2Info.total;

 const rhetoricalQaCount=(raw.match(/phải chăng[^?\n]{4,100}\?|\bvậy\b[^?\n]{4,80}\?/gi)??[]).length;
 const commaCount=(raw.match(/,/g)??[]).length;
 const commaPerSentence=Number((commaCount/Math.max(sentenceCount,1)).toFixed(2));
 const hasMicroImperfection=/[a-zà-ỹ][,;][a-zà-ỹ]/i.test(raw)||/\.{3}/.test(raw);
 const exclamationCount=(raw.match(/!/g)??[]).length;

 const openSlice=lower.slice(0,160);
 const closeSlice=lower.slice(Math.max(0,lower.length-220));
 const openingMatch=/(?:trong văn học|tác phẩm|đoạn thơ|đoạn trích|nhắc đến|bài thơ[^.\n]{0,60}là một|đã khắc họa)/.test(openSlice);
 const closingMatch=/(?:tóm lại|qua đó|có thể nói|có thể khẳng định|tất cả đã|chính vì vậy|để lại dấu ấn|mãi mãi)/.test(closeSlice);
 const openingClosingSymmetry=wordCount>=80&&openingMatch&&closingMatch;

 // 3. Human counter-signals
 const voiceMatches=findMatchedPhrases(lower,HUMAN_VOICE_PHRASES);
 const colloquialMatches=findMatchedPhrases(lower,HUMAN_COLLOQUIAL_PHRASES);
 const hasHighBurstiness=sentenceLengthCV!==null&&sentenceLengthCV>=0.45&&sentenceCount>=4;

 const allCleanStarts=sentenceCount>=4&&meaningfulSentences.every(s=>/^["“'(\[]?[A-ZÀ-Ỹ0-9]/.test(s));
 const noPersonalOrColloquial=voiceMatches.length===0&&colloquialMatches.length===0;
 const zeroErrorPolish=wordCount>=80
  &&!hasMicroImperfection
  &&sentenceCount>=4
  &&commaPerSentence>=0.95
  &&allCleanStarts
  &&(aiPhraseCount>=2||(noPersonalOrColloquial&&exclamationCount===0&&tier1Matches.length>=1));

 const cleanTelemetry=sanitizeTelemetry(telemetry);
 const pastedRatio=cleanTelemetry&&raw.length>0
  ?clamp(cleanTelemetry.pastedChars/raw.length,0,1)
  :0;
 const strongPasteDetected=Boolean(
  cleanTelemetry&&((pastedRatio>=0.50&&wordCount>=40)||cleanTelemetry.maxBurstChars>=180),
 );

 let clichéScore=clamp(tier1Matches.length*9,0,42);
 if(tier2Info.total>=3&&tier2DensityPer100>=4.0){
  clichéScore+=22;
 }else if(tier2Info.total>=2&&tier2DensityPer100>=2.6){
  clichéScore+=16;
 }else if(tier2Info.total>=3){
  clichéScore+=12;
 }else if(tier2Info.total===2){
  clichéScore+=6;
 }
 if(parallelismCount>=2&&wordCount<280){
  clichéScore+=12;
 }else if(parallelismCount===1&&wordCount<120){
  clichéScore+=5;
 }
 if(zeroErrorPolish)clichéScore+=14;
 if(openingClosingSymmetry)clichéScore+=10;
 if(rhetoricalQaCount>=1)clichéScore+=8;
 if(strongPasteDetected)clichéScore+=28;

 // 4. Burstiness & structural symmetry
 let rhythmScore=0;
 if(sentenceCount>=4&&sentenceLengthCV!==null){
  if(sentenceLengthCV<0.24)rhythmScore+=16;
  else if(sentenceLengthCV<0.32)rhythmScore+=12;
  else if(sentenceLengthCV<0.40)rhythmScore+=6;
 }
 if(paragraphCount>=3&&paragraphBalanceCV!==null&&paragraphBalanceCV<0.24){
  rhythmScore+=10;
 }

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
 if(!strongPasteDetected&&!hasFormattingResidue){
  if(voiceMatches.length>0)humanDeduction+=8;
  if(hasHighBurstiness)humanDeduction+=8;
  if(colloquialMatches.length>0||hasMicroImperfection)humanDeduction+=6;
  humanDeduction=clamp(humanDeduction,0,20);
  if(tier1Matches.length>=2||zeroErrorPolish){
   humanDeduction=Math.round(humanDeduction*0.5);
  }
 }

 let stylometryPercent=clamp(Math.round(10+formattingScore+clichéScore+rhythmScore-humanDeduction),0,100);
 if(wordCount<45&&!hasFormattingResidue&&!strongPasteDetected&&(tier1Matches.length+tier2Info.total)<3){
  stylometryPercent=Math.min(stylometryPercent,48);
 }

 let confidence='Cao';
 if(wordCount<45){
  confidence=(hasFormattingResidue||strongPasteDetected)&&wordCount>=20?'Trung bình':'Thấp';
 }else if(wordCount<120&&!strongPasteDetected&&!hasFormattingResidue){
  confidence='Trung bình';
 }

 const aiSignals=[];
 if(strongPasteDetected&&cleanTelemetry){
  aiSignals.push(`Phát hiện dán trực tiếp ${cleanTelemetry.maxBurstChars} ký tự (~${Math.round(pastedRatio*100)}% bài làm) trong 1 thao tác`);
 }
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
 if(tier2Info.total>=2&&(tier2DensityPer100>=2.6||tier2Info.total>=3)){
  aiSignals.push(`Mật độ từ nối chuyển đoạn công thức cao ("${tier2Info.matched.slice(0,3).join('", "')}")`);
 }
 if(zeroErrorPolish&&aiSignals.length<4){
  aiSignals.push(`Văn phong trau chuốt đồng nhất không tì vết, dấu câu dày (${commaPerSentence} dấu phẩy/câu)`);
 }
 if(openingClosingSymmetry&&aiSignals.length<4){
  aiSignals.push('Cấu trúc mở – kết khuôn mẫu khép kín điển hình của văn bản AI');
 }
 if(sentenceCount>=4&&sentenceLengthCV!==null&&sentenceLengthCV<0.32&&aiSignals.length<4){
  aiSignals.push(`Độ dài các câu đồng đều bất thường (CV=${sentenceLengthCV.toFixed(2)})`);
 }else if(paragraphCount>=3&&paragraphBalanceCV!==null&&paragraphBalanceCV<0.24&&aiSignals.length<4){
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
  commaPerSentence,
  zeroErrorPolish,
  openingClosingSymmetry,
  rhetoricalQaCount,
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
  telemetry:cleanTelemetry,
  pastedRatio:Number(pastedRatio.toFixed(2)),
  strongPasteDetected,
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
  :(formatParts.length?`ít/không rõ (${formatParts.join(', ')})`:'Không có (lưu ý: AI viết văn xuôi sạch thường KHÔNG có Markdown)');
 const clichéLine=analysis.tier1Matches.length||analysis.tier2Matches.length
  ?[
   analysis.tier1Matches.length?`Cụm AI (${analysis.tier1Matches.length}): "${analysis.tier1Matches.slice(0,5).join('", "')}"`:'',
   analysis.tier2Matches.length?`Từ nối công thức (${analysis.tier2Total} lượt, ${analysis.tier2DensityPer100}/100 từ): "${analysis.tier2Matches.slice(0,5).join('", "')}"`:'',
  ].filter(Boolean).join(' | ')
  :'Chưa khớp cụm từ điển cố định';
 const polishParts=[];
 if(analysis.zeroErrorPolish)polishParts.push('trau chuốt đồng nhất không lỗi chính tả');
 if(analysis.openingClosingSymmetry)polishParts.push('mở–kết khuôn mẫu');
 if(analysis.rhetoricalQaCount>0)polishParts.push(`${analysis.rhetoricalQaCount} câu hỏi tu từ kiểu AI`);
 const polishLine=polishParts.length?polishParts.join(', '):'Bình thường';
 const humanLine=analysis.humanSignals.length
  ?analysis.humanSignals.join('; ')
  :'Chưa rõ dấu hiệu tự thuật/cảm xúc cá nhân';
 const pasteLine=analysis.telemetry&&analysis.telemetry.pastedEvents>0
  ?`Dán trực tiếp ${analysis.telemetry.pastedEvents} lần, tổng ${analysis.telemetry.pastedChars} ký tự (~${Math.round(analysis.pastedRatio*100)}% bài làm), đoạn dán lớn nhất ${analysis.telemetry.maxBurstChars} ký tự`
  :'Không ghi nhận thao tác dán khối lớn trong trình soạn thảo';

 return '--- CHỈ SỐ VĂN PHONG ĐỊNH LƯỢNG (HỆ THỐNG ĐO TỰ ĐỘNG) ---\n'
  +`- Quy mô bài viết: ${analysis.wordCount} từ, ${analysis.sentenceCount} câu (TB ${analysis.avgSentenceWords} từ/câu, ${analysis.commaPerSentence} dấu phẩy/câu), ${analysis.paragraphCount} đoạn.\n`
  +`- Biến thiên độ dài câu (CV): ${cvText} (CV < 0.32: đều kiểu AI; CV >= 0.45: nhịp tự nhiên).\n`
  +`- Định dạng Markdown / dấu —: ${formatLine}.\n`
  +`- Cụm từ rập khuôn: ${clichéLine}.\n`
  +`- Độ trau chuốt & bố cục: ${polishLine}.\n`
  +`- Tín hiệu soạn thảo trong phòng: ${pasteLine}.\n`
  +`- Dấu hiệu tự nhiên của học sinh: ${humanLine}.\n`
  +`- Cảnh báo chuyển tab trong phòng: ${analysis.violationsCount} lần (LƯU Ý: chuyển tab chỉ là bối cảnh tham khảo, TUYỆT ĐỐI không dùng riêng việc chuyển tab để kết luận là AI).\n`
  +'--- HẾT CHỈ SỐ ĐỊNH LƯỢNG ---';
}

export function calibrateAiStyleEstimate(llmEstimate,analysis){
 if(!llmEstimate||typeof llmEstimate!=='object')return null;
 const rawPct=Number(llmEstimate.percent);
 if(!Number.isFinite(rawPct))return null;
 const llmPercent=clamp(Math.round(rawPct),0,100);
 if(!analysis)return llmEstimate;

 const criteria=normalizeCriteria(llmEstimate.criteria);
 let criteriaPercent=null;
 if(criteria){
  criteriaPercent=Math.round(
   criteria.llmSelfMatch*0.30
   +criteria.aiLexicon*0.20
   +criteria.structureFormula*0.18
   +criteria.prosePolish*0.14
   +criteria.lackOfPersonalVoice*0.10
   +criteria.rhythmUniformity*0.08,
  );
 }

 let semanticPercent=llmPercent;
 if(criteriaPercent!==null){
  if(criteriaPercent>=llmPercent){
   semanticPercent=Math.round(llmPercent*0.35+criteriaPercent*0.65);
  }else if(criteriaPercent<llmPercent-15){
   semanticPercent=Math.round(llmPercent*0.55+criteriaPercent*0.45);
  }
 }

 let calibrated=semanticPercent;
 if(analysis.stylometryPercent>calibrated){
  calibrated=Math.round(calibrated*0.65+analysis.stylometryPercent*0.35);
 }
 if(analysis.stylometryPercent>=70){
  calibrated=Math.max(calibrated,Math.round(analysis.stylometryPercent*0.90));
 }
 if(analysis.formattingHitCount>=2){
  calibrated=Math.max(calibrated,72);
 }
 if(analysis.strongPasteDetected){
  calibrated=Math.max(
   calibrated,
   semanticPercent>=45||analysis.stylometryPercent>=45?82:70,
  );
 }

 if(analysis.wordCount<45&&!analysis.hasFormattingResidue&&!analysis.strongPasteDetected&&analysis.aiPhraseCount<2){
  calibrated=Math.min(calibrated,55);
 }

 if(!analysis.hasFormattingResidue
  &&!analysis.strongPasteDetected
  &&analysis.tier1Matches.length===0
  &&analysis.humanSignals.length>=2
  &&analysis.stylometryPercent<=25
  &&semanticPercent<=55){
  calibrated=Math.min(calibrated,30);
 }

 const percent=clamp(Math.round(calibrated),0,100);
 const level=percent<=25?'Thấp':percent<=55?'Trung bình':percent<=79?'Cao':'Rất cao';

 let confidence;
 const llmConf=['Thấp','Trung bình','Cao'].includes(llmEstimate.confidence)
  ?llmEstimate.confidence
  :'';
 if(analysis.strongPasteDetected&&analysis.wordCount>=20){
  confidence='Cao';
 }else if(analysis.wordCount<45&&!analysis.hasFormattingResidue){
  confidence='Thấp';
 }else if(analysis.wordCount<45&&analysis.hasFormattingResidue){
  confidence=llmConf==='Thấp'?'Thấp':'Trung bình';
 }else{
  confidence=llmConf||analysis.confidence;
 }

 const mergedSignals=cleanTextList([
  ...(analysis.strongPasteDetected&&analysis.aiSignals.length?[analysis.aiSignals[0]]:[]),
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
 if(analysis.wordCount<45&&!analysis.strongPasteDetected&&!note.toLowerCase().includes('ngắn')){
  const suffix=' Bài viết ngắn (<45 từ) nên độ tin cậy ước lượng thấp hơn.';
  note=(note.length+suffix.length<=280)?`${note}${suffix}`:note;
 }

 const out={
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
   pastedRatio:analysis.telemetry?analysis.pastedRatio:null,
   maxBurstChars:analysis.telemetry?.maxBurstChars??0,
  },
  note,
 };
 if(criteria)out.criteria=criteria;
 return out;
}

const SCHOOL_ESSAY_CLICHES=[
 'như chúng ta đã biết',
 'qua tác phẩm trên ta thấy',
 'qua tác phẩm trên, ta thấy',
 'là một trong những tác phẩm tiêu biểu',
 'đã để lại trong lòng người đọc',
 'mãi sống trong lòng bạn đọc',
 'mãi mãi sống trong lòng người đọc',
 'không thể phủ nhận rằng',
 'có thể khẳng định rằng',
 'tóm lại, tác phẩm đã',
 'tác phẩm đã khắc họa thành công',
 'người đọc không khỏi xúc động',
 'chúng ta cần phải biết',
 'với ngòi bút tài hoa',
 'một kiệt tác bất hủ',
];

const EXTRA_PERSONAL_VOICE_PHRASES=[
 ...HUMAN_VOICE_PHRASES,
 ...HUMAN_COLLOQUIAL_PHRASES,
 'theo mình',
 'mình thấy',
 'mình nhận thấy',
 'mình nghĩ',
 'mình ấn tượng',
 'mình rất thích',
 'với mình',
 'bản thân mình',
 'riêng mình',
 'khi đọc câu',
 'khi đọc đến',
 'chi tiết',
 'câu thơ',
 'hình ảnh',
 'chữ',
];

const LITERARY_SENSORY_VERBS=[
 'gợi lên',
 'ám ảnh',
 'day dứt',
 'đối lập',
 'ẩn dụ',
 'lặng đi',
 'chạm tới',
 'xé lòng',
 'vỡ òa',
 'lắng lại',
 'khắc khoải',
 'chới với',
 'nghẹn ngào',
];

function splitSentencesPreserve(raw){
 const protectedText=raw.replace(/\b(GS|PGS|TS|ThS|BS|KS|TP|NXB|tr|v\.v|Jr|Sr|Mr|Mrs|Dr)\./gi,'$1\u0000');
 return protectedText
  ?protectedText.split(/(?<=[.!?…])(?=\s|$)|\n+/)
   .map(s=>s.replaceAll('\u0000','.').trim())
   .filter(Boolean)
  :[];
}

/**
 * Computes an explainable Voice & Originality Mirror analysis for Vietnamese student essays.
 */
export function analyzeVoiceMirror(draftText){
 const raw=String(draftText??'').replace(/\r\n/g,'\n').trim();
 const analysis=analyzeVietnameseAiStyle(raw);
 const rawWords=raw?raw.toLowerCase().match(/[\p{L}\p{N}]+/gu)??[]:[];
 const totalLexWords=rawWords.length;
 const uniqueWords=new Set(rawWords);
 const rawTtr=totalLexWords>0?uniqueWords.size/totalLexWords:0;
 const lengthSmoothing=totalLexWords>0?Math.min(0.18,Math.max(0,(totalLexWords-45)*0.0007)):0;
 const lexicalDiversity=totalLexWords>0?Number(clamp(rawTtr+lengthSmoothing,0,1).toFixed(2)):0;

 const cv=analysis.sentenceLengthCV;
 const cvScore=cv===null
  ?48
  :cv>=0.52?92:cv>=0.40?80:cv>=0.30?62:cv>=0.22?42:26;
 const ttrScore=totalLexWords===0?0:clamp(Math.round(lexicalDiversity*112),18,96);
 const rhythmDiversityScore=analysis.wordCount<15
  ?clamp(Math.round(ttrScore*0.7),0,75)
  :clamp(Math.round(cvScore*0.58+ttrScore*0.42),0,100);

 const lower=raw.toLowerCase();
 const schoolCliches=findMatchedPhrases(lower,SCHOOL_ESSAY_CLICHES);
 const allCliches=cleanTextList([...schoolCliches,...analysis.tier1Matches],16,120);
 const quoteMatches=raw.match(/["“«][^"\n”»]{4,140}["”»]/g)??[];
 const personalVoiceHits=findMatchedPhrases(lower,EXTRA_PERSONAL_VOICE_PHRASES);
 const sensoryHits=findMatchedPhrases(lower,LITERARY_SENSORY_VERBS);

 let evidenceVoiceScore=24;
 if(quoteMatches.length>0)evidenceVoiceScore+=Math.min(34,quoteMatches.length*14);
 if(personalVoiceHits.length>0)evidenceVoiceScore+=Math.min(26,personalVoiceHits.length*8);
 if(sensoryHits.length>0)evidenceVoiceScore+=Math.min(18,sensoryHits.length*6);
 if(analysis.wordCount<25)evidenceVoiceScore=Math.min(evidenceVoiceScore,64);
 evidenceVoiceScore=clamp(Math.round(evidenceVoiceScore),0,100);

 const clicheRiskScore=clamp(
  Math.round(
   analysis.stylometryPercent*0.55
   +Math.min(36,schoolCliches.length*12)
   +Math.min(24,analysis.tier1Matches.length*8)
   +Math.min(18,analysis.tier2Total*4.5),
  ),
  0,
  100,
 );

 let originalityScore=clamp(
  Math.round(100-clicheRiskScore*0.58+evidenceVoiceScore*0.26+rhythmDiversityScore*0.16-(analysis.stylometryPercent>=65?12:0)),
  0,
  100,
 );
 if(analysis.wordCount<25){
  originalityScore=clamp(Math.round(45+(originalityScore-50)*0.45),28,72);
 }

 let verdictLabel='Đậm màu văn mẫu / AI, nên viết lại bằng giọng mình';
 if(analysis.wordCount<25){
  verdictLabel='Bài viết còn ngắn để soi trọn vẹn';
 }else if(originalityScore>=72&&clicheRiskScore<=35){
  verdictLabel='Giọng văn riêng nổi bật';
 }else if(originalityScore>=48){
  verdictLabel='Khá tự nhiên, còn vài chỗ khuôn mẫu';
 }

 const rawSentences=splitSentencesPreserve(raw);
 const sentences=rawSentences.map((sentenceText,idx)=>{
  const sWords=sentenceText.split(/\s+/).filter(Boolean);
  const sWordCount=sWords.length;
  const sLower=sentenceText.toLowerCase();
  const sSchool=findMatchedPhrases(sLower,SCHOOL_ESSAY_CLICHES);
  const sTier1=findMatchedPhrases(sLower,TIER1_AI_CLICHES);
  const sTier2=findMatchedPhrases(sLower,TIER2_DISCOURSE_TRANSITIONS);
  const sPersonal=findMatchedPhrases(sLower,EXTRA_PERSONAL_VOICE_PHRASES);
  const sSensory=findMatchedPhrases(sLower,LITERARY_SENSORY_VERBS);
  const hasQuote=/["“«][^"\n”»]{3,140}["”»]/.test(sentenceText);
  const hasMd=/\*\*[^*\n]{2,90}\*\*/.test(sentenceText)||/^\s*#{1,4}\s+\S/.test(sentenceText);
  const sEmDash=(sentenceText.match(/\u2014/g)??[]).length;
  const hasParallel=/không chỉ[^.!?\n]{2,70}mà còn/i.test(sentenceText);
  const startsFormula=/^(?:thứ nhất|thứ hai|thứ ba|bên cạnh đó|hơn nữa|ngoài ra|tóm lại|nhìn chung|qua đó|từ đó|có thể thấy|có thể khẳng định)\b/i.test(sentenceText.trim());

  const matchedPhrases=cleanTextList([...sSchool,...sTier1,...(startsFormula?sTier2:[])],6,100);
  let tag='neutral';
  let reason='Câu chuyển ý hoặc dẫn dắt trung tính, giữ mạch logic bài viết.';
  let tip='Nếu muốn câu sắc nét hơn, thử gắn trực tiếp 1 chi tiết nghệ thuật hoặc câu hỏi gợi mở.';

  if(hasMd||sEmDash>=2||sTier1.length>=2||(hasParallel&&sTier1.length>=1)){
   tag='ai_like';
   reason=hasMd
    ?'Câu còn dấu định dạng Markdown hoặc cặp gạch ngang dài dễ gặp ở văn bản AI.'
    :`Câu lặp mô-típ trau chuốt kiểu AI (${cleanTextList([...sTier1,...matchedPhrases],3,80).join(', ')||'cấu trúc đối xứng khuôn mẫu'}).`;
   tip='Bỏ khung sáo ngữ; viết lại thẳng cảm nhận của em gắn với 1 chữ/hình ảnh cụ thể trong văn bản.';
  }else if(sSchool.length>0||sTier1.length>0||(startsFormula&&!hasQuote&&sTier2.length>=1)){
   tag='cliche';
   reason=`Có cụm sáo ngữ / mở-chốt kiểu văn mẫu (${matchedPhrases.slice(0,2).join(', ')||'từ nối công thức'}).`;
   tip='Thay cụm mở đầu chung chung bằng quan sát riêng: "Khi đọc đến chi tiết...", hoặc trích thẳng từ ngữ đắt trong tác phẩm.';
  }else if(hasQuote||(sPersonal.length>0&&matchedPhrases.length===0)||(sSensory.length>0&&sWordCount>=8)){
   tag='authentic';
   reason=hasQuote
    ?'Có dẫn chứng trích trực tiếp từ văn bản kết hợp lập luận riêng.'
    :'Giọng văn tự nhiên, có cảm nhận cá nhân và từ ngữ giàu sức gợi.';
   tip='Giữ mạch phân tích cụ thể này và có thể đào sâu thêm tác dụng nghệ thuật của chi tiết vừa nêu.';
  }

  return {
   index:idx,
   text:sentenceText,
   wordCount:sWordCount,
   tag,
   matchedPhrases,
   reason,
   tip,
  };
 });

 const authenticCount=sentences.filter(s=>s.tag==='authentic').length;
 const flaggedCount=sentences.filter(s=>s.tag==='cliche'||s.tag==='ai_like').length;

 const voiceStrengths=[];
 if(quoteMatches.length>0)voiceStrengths.push(`Có ${quoteMatches.length} trích dẫn trực tiếp bám sát văn bản.`);
 if(authenticCount>0)voiceStrengths.push(`${authenticCount} câu mang dấu ấn cá nhân & cảm nhận cụ thể.`);
 if(cv!==null&&cv>=0.40)voiceStrengths.push(`Nhịp câu linh hoạt tự nhiên (CV=${cv.toFixed(2)}).`);
 if(lexicalDiversity>=0.62&&totalLexWords>=25)voiceStrengths.push(`Vốn từ đa dạng (${Math.round(lexicalDiversity*100)}% từ không lặp).`);
 if(voiceStrengths.length===0&&analysis.wordCount>=20){
  voiceStrengths.push('Đã hình thành khung ý cơ bản; hãy thêm trích dẫn nguyên văn để giọng viết bật rõ hơn.');
 }

 const improvementTips=[];
 if(allCliches.length>0){
  improvementTips.push(`Thay ${allCliches.length} cụm sáo ngữ quen thuộc ("${allCliches.slice(0,2).join('", "')}") bằng nhận xét trực tiếp từ chi tiết văn bản.`);
 }
 if(quoteMatches.length===0&&analysis.wordCount>=25){
  improvementTips.push('Chưa thấy trích dẫn trong ngoặc kép — hãy trích ít nhất 1–2 cụm từ hoặc câu thơ nguyên văn để làm điểm tựa lập luận.');
 }
 if(cv!==null&&cv<0.32&&analysis.sentenceCount>=4){
  improvementTips.push(`Độ dài các câu đang khá đều (CV=${cv.toFixed(2)}); thử xen 1 câu ngắn dứt khoát để tạo điểm nhấn.`);
 }
 if(flaggedCount===0&&improvementTips.length===0&&analysis.wordCount>=25){
  improvementTips.push('Giọng văn đang khá sạch và tự nhiên; có thể đối chiếu thêm góc nhìn phản biện trước khi chốt bài.');
 }

 return {
  originalityScore,
  clicheRiskScore,
  rhythmDiversityScore,
  evidenceVoiceScore,
  lexicalDiversity,
  burstinessCv:cv===null?null:Number(cv.toFixed(2)),
  wordCount:analysis.wordCount,
  sentenceCount:sentences.length,
  verdictLabel,
  matchedCliches:allCliches,
  matchedTransitions:analysis.tier2Matches,
  voiceStrengths:voiceStrengths.slice(0,4),
  improvementTips:improvementTips.slice(0,4),
  sentences,
 };
}
