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
 'bức thông điệp giàu ý nghĩa',
 'lời nhắn nhủ sâu sắc',
 'gợi mở nhiều suy ngẫm',
 'khắc họa thành công hình tượng',
 'ngôn từ giàu hình ảnh và nhạc điệu',
 'bút pháp nghệ thuật tinh tế',
 'chiều sâu tư tưởng và nghệ thuật',
 'vẻ đẹp bi tráng và hào hoa',
 'nỗi niềm trăn trở của tác giả',
 'hình ảnh mang tính biểu tượng cao',
 'sự giao thoa tinh tế',
 'lắng đọng trong tâm trí người đọc',
 'nhịp điệu câu thơ linh hoạt',
 'tạo nên sức hấp dẫn riêng',
 'thể hiện tư tưởng nhân đạo mới mẻ',
 'mạch cảm xúc xuyên suốt',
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

const NLXH_AI_CLICHES=[
 'trong xã hội hiện đại',
 'trong xã hội ngày nay',
 'trong cuộc sống hiện đại',
 'trong cuộc sống ngày nay',
 'trong bối cảnh xã hội hiện đại',
 'trong thời đại công nghệ số',
 'trong thời đại ngày nay',
 'là một phẩm chất tốt đẹp',
 'là một phẩm chất quý giá',
 'là một đức tính quý báu',
 'là một yếu tố quan trọng',
 'là một trong những yếu tố quan trọng',
 'là một phần không thể thiếu',
 'mà mỗi con người cần có',
 'đóng vai trò vô cùng quan trọng',
 'giữ vai trò vô cùng quan trọng',
 'góp phần xây dựng một xã hội',
 'xây dựng một xã hội văn minh',
 'xã hội văn minh, nhân ái',
 'xã hội ngày càng tốt đẹp',
 'cộng đồng văn minh',
 'sống có trách nhiệm',
 'sống tốt đẹp và ý nghĩa hơn',
 'sống có ý nghĩa hơn',
 'cuộc sống tốt đẹp và ý nghĩa',
 'cuộc sống trở nên tốt đẹp hơn',
 'mỗi chúng ta cần nuôi dưỡng',
 'mỗi chúng ta cần rèn luyện',
 'mỗi chúng ta cần nhận thức',
 'mỗi chúng ta cần phải',
 'mỗi người cần rèn luyện',
 'từ những việc nhỏ nhất',
 'từ những hành động nhỏ nhất',
 'những hành động giản dị như',
 'những điều tốt đẹp mà người khác',
 'được thể hiện qua những hành động',
 'những mối quan hệ tốt đẹp',
 'dễ đánh mất những mối quan hệ',
 'trân trọng những giá trị trong cuộc sống',
 'khi con người ngày càng bận rộn',
 'bận rộn với công việc và công nghệ',
 'càng trở nên cần thiết',
 'càng trở nên quan trọng hơn bao giờ hết',
 'trở nên quan trọng hơn bao giờ hết',
 'đội ngũ y bác sĩ',
 'trong đại dịch covid-19',
 'những tình nguyện viên',
 'nỗ lực giúp đỡ cộng đồng',
 'tạo động lực để phát triển',
 'vượt qua mọi khó khăn, thử thách',
 'vượt qua mọi khó khăn thử thách',
 'hướng tới một tương lai tươi sáng',
 'nền tảng để con người',
 'chìa khóa dẫn đến thành công',
 'chìa khóa mở ra cánh cửa',
 'không thể tách rời',
 'cần có và gìn giữ',
 'phát huy những giá trị tốt đẹp',
 'lan tỏa những giá trị tích cực',
 'lan tỏa năng lượng tích cực',
 'những người sống vô ơn',
 'phê phán những người',
 'thay đổi tích cực cho xã hội',
 'góp phần tạo nên một xã hội',
 'rèn luyện bản thân mỗi ngày',
 'trở thành phiên bản tốt hơn của chính mình',
 'trong kỷ nguyên vươn mình',
 'giữa guồng quay hối hả',
 'giữa nhịp sống hối hả',
 'không phải là điều gì quá lớn lao',
 'bắt đầu từ những điều bình dị',
 'hành trình hoàn thiện bản thân',
 'kim chỉ nam dẫn lối',
 'hành trang quý giá',
 'điểm tựa vững chắc',
 'lan tỏa yêu thương',
 'góp phần làm đẹp cho đời',
 'mỗi cá nhân là một tế bào',
 'đánh thức những giá trị tốt đẹp',
];

const NLXH_SENTENCE_STARTERS=/^(?:thứ nhất|thứ hai|thứ ba|đầu tiên|cuối cùng|bên cạnh đó|hơn nữa|ngoài ra|mặt khác|một mặt|tóm lại|nhìn chung|qua đó|từ đó|có thể thấy|có thể khẳng định|đặc biệt|chẳng hạn|ví dụ như|ngược lại|trái lại|vì vậy|do đó|chính vì vậy|tuy nhiên|thực tế cho thấy|như vậy|không chỉ vậy|đồng thời)\b/i;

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

const LIVED_PERSONAL_VOICE_PHRASES=[
 ...HUMAN_VOICE_PHRASES,
 ...HUMAN_COLLOQUIAL_PHRASES,
 'em từng',
 'mình từng',
 'tôi từng',
 'em nhớ',
 'mình nhớ',
 'có lần',
 'hôm đó',
 'hồi nhỏ',
 'bà nội',
 'ông ngoại',
 'mẹ mình',
 'bố mình',
 'bạn cùng bàn',
 'lớp mình',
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
 'tự dưng',
 'nghĩ lại',
 'lúc ấy',
 'đến giờ mình vẫn',
 'đến giờ em vẫn',
];

const LITERARY_CRAFT_TERMS=[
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

const CALIBRATION_NOTE='Ước lượng mức độ rập khuôn theo văn mẫu và văn bản AI tạo sinh nhằm hỗ trợ rèn giọng viết cá nhân — chỉ mang tính tham khảo học tập, không dùng để quy chụp.';

function detectNlxhFormulaSteps(raw,lower){
 const labels=[];
 const headSlice=lower.slice(0,220);
 if(/(?:trong xã hội|trong cuộc sống|trong thời đại|nhắc đến|giữa dòng chảy|ở bất kỳ thời đại nào)/.test(headSlice)){
  labels.push('Mở đoạn khái quát thời đại');
 }
 if(/(?:\blà sự\b|\blà phẩm chất\b|\blà đức tính\b|\blà thái độ\b|\blà khả năng\b|\blà việc\b)/.test(lower)){
  labels.push('Định nghĩa khái niệm mẫu');
 }
 if(/(?:được thể hiện qua|biểu hiện qua|thể hiện ở việc|không ở đâu xa mà|từ những hành động|từ những việc làm)/.test(lower)){
  labels.push('Liệt kê biểu hiện');
 }
 if(/(?:chẳng hạn|ví dụ như|tiêu biểu là|như trong đại dịch|minh chứng rõ|chúng ta có thể thấy qua)/.test(lower)){
  labels.push('Dẫn chứng minh họa điển hình');
 }
 if(/(?:không chỉ[^.!?\n]{2,70}mà còn|ngược lại,\s*(?:những|có những|vẫn còn|một số)|trái lại,\s*(?:những|có những))/.test(raw)){
  labels.push('Song hành / Phản đề công thức');
 }
 const tailSlice=lower.slice(Math.max(0,lower.length-260));
 if(/(?:vì vậy,\s*mỗi chúng ta|bởi vậy,\s*mỗi người|hãy biết|cần nuôi dưỡng|cần rèn luyện|ý nghĩa hơn|văn minh,\s*nhân ái|tốt đẹp hơn)/.test(tailSlice)){
  labels.push('Chốt bài học kêu gọi chung');
 }
 return {count:labels.length,labels};
}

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

export function analyzeVietnameseAiStyle(studentAnswer,{violationsCount=0,telemetry=null,question='',passage=''}={}){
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
 const schoolMatches=findMatchedPhrases(lower,SCHOOL_ESSAY_CLICHES);
 const nlxhMatches=findMatchedPhrases(lower,NLXH_AI_CLICHES);
 const formulaSteps=detectNlxhFormulaSteps(raw,lower);
 const starterTransitionCount=sentenceSegments.filter(s=>NLXH_SENTENCE_STARTERS.test(s.trim())).length;
 const tier2DensityPer100=wordCount>0?(tier2Info.total*100)/wordCount:0;
 const parallelismCount=(raw.match(/không chỉ[^.!?\n]{2,70}mà còn/gi)??[]).length
  +(raw.match(/vừa[^.!?\n]{2,50}vừa/gi)??[]).length;
 const aiPhraseCount=tier1Matches.length+tier2Info.total+schoolMatches.length+nlxhMatches.length;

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

 // 3. Human counter-signals & camouflaged AI-pronoun detection
 const voiceMatches=findMatchedPhrases(lower,HUMAN_VOICE_PHRASES);
 const colloquialMatches=findMatchedPhrases(lower,HUMAN_COLLOQUIAL_PHRASES);
 const concreteLivedMatches=findMatchedPhrases(
  lower,
  LIVED_PERSONAL_VOICE_PHRASES.filter(p=>!HUMAN_VOICE_PHRASES.includes(p)&&!HUMAN_COLLOQUIAL_PHRASES.includes(p)),
 );
 const quoteMatches=raw.match(/["“«][^"\n”»]{3,140}["”»]/g)??[];
 const hasHighBurstiness=sentenceLengthCV!==null&&sentenceLengthCV>=0.45&&sentenceCount>=4;
 const camouflagedPersonalVoice=voiceMatches.length>0
  &&concreteLivedMatches.length===0
  &&colloquialMatches.length===0
  &&quoteMatches.length===0
  &&((tier1Matches.length+nlxhMatches.length+schoolMatches.length)>=2||formulaSteps.count>=4);

 const triadicPraiseCount=(raw.match(/\b(?:sâu sắc|tinh tế|chân thực|sinh động|mộc mạc|giản dị|hào hoa|bi tráng|rõ ràng|mạch lạc),\s*(?:sâu sắc|tinh tế|chân thực|sinh động|mộc mạc|giản dị|hào hoa|bi tráng|rõ ràng|mạch lạc)\s+(?:và|nhưng)\s+(?:giàu|đầy|rất)\b/gi)??[]).length;

 // Check textual grounding when reading passage is available
 const cleanPassage=String(passage??'').trim();
 const cleanQuestion=String(question??'').trim();
 let lackOfTextualAnchor=false;
 if(cleanPassage.length>=40&&wordCount>=75&&quoteMatches.length===0&&/phân tích|cảm nhận|đoạn thơ|đoạn trích|văn bản|nhân vật|hình ảnh|chi tiết/i.test(`${cleanQuestion} ${openSlice}`)){
  const passageTokens=new Set(
   (cleanPassage.toLowerCase().match(/[\p{L}]{4,}/gu)??[]).filter(w=>w.length>=4),
  );
  let sharedCount=0;
  if(passageTokens.size>=5){
   const answerUnique=new Set((lower.match(/[\p{L}]{4,}/gu)??[]));
   for(const tok of answerUnique){
    if(passageTokens.has(tok))sharedCount++;
   }
   if(sharedCount<=2&&(aiPhraseCount>=2||formulaSteps.count>=3)){
    lackOfTextualAnchor=true;
   }
  }
 }

 const allCleanStarts=sentenceCount>=4&&meaningfulSentences.every(s=>/^["“'(\[]?[A-ZÀ-Ỹ0-9]/.test(s));
 const noPersonalOrColloquial=(voiceMatches.length===0||camouflagedPersonalVoice)&&colloquialMatches.length===0&&concreteLivedMatches.length===0;
 const zeroErrorPolish=wordCount>=80
  &&!hasMicroImperfection
  &&sentenceCount>=4
  &&commaPerSentence>=0.95
  &&allCleanStarts
  &&(aiPhraseCount>=2||(noPersonalOrColloquial&&exclamationCount===0&&(tier1Matches.length+nlxhMatches.length+schoolMatches.length)>=1));

 const cleanTelemetry=sanitizeTelemetry(telemetry);
 const pastedRatio=cleanTelemetry&&raw.length>0
  ?clamp(cleanTelemetry.pastedChars/raw.length,0,1)
  :0;
 const strongPasteDetected=Boolean(
  cleanTelemetry&&((pastedRatio>=0.50&&wordCount>=40)||cleanTelemetry.maxBurstChars>=180),
 );
 const wordsPerMinute=cleanTelemetry&&cleanTelemetry.activeSeconds>=4
  ?Math.round((wordCount*60)/cleanTelemetry.activeSeconds)
  :(cleanTelemetry&&cleanTelemetry.activeSeconds>0&&wordCount>=60?999:null);
 const suspiciousFastInput=Boolean(
  cleanTelemetry
  &&!strongPasteDetected
  &&wordCount>=70
  &&((cleanTelemetry.editCount>0&&cleanTelemetry.editCount<=Math.max(4,Math.floor(wordCount/20))&&cleanTelemetry.activeSeconds<=35)
   ||(wordsPerMinute!==null&&wordsPerMinute>=220&&wordCount>=85)),
 );

 let clichéScore=clamp(tier1Matches.length*9,0,42);
 if(nlxhMatches.length>0||schoolMatches.length>0){
  clichéScore+=Math.min(38,(nlxhMatches.length+schoolMatches.length)*8);
 }
 if(formulaSteps.count>=4){
  clichéScore+=(formulaSteps.count-2)*8;
 }else if(formulaSteps.count===3){
  clichéScore+=6;
 }
 if(starterTransitionCount>=2){
  clichéScore+=Math.min(18,starterTransitionCount*4.5);
 }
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
 if(triadicPraiseCount>=1)clichéScore+=Math.min(12,triadicPraiseCount*6);
 if(camouflagedPersonalVoice)clichéScore+=8;
 if(lackOfTextualAnchor)clichéScore+=8;
 if(zeroErrorPolish)clichéScore+=14;
 if(openingClosingSymmetry)clichéScore+=10;
 if(rhetoricalQaCount>=1)clichéScore+=8;
 if(strongPasteDetected)clichéScore+=28;
 if(suspiciousFastInput)clichéScore+=20;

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
 if((voiceMatches.length>0&&!camouflagedPersonalVoice)||concreteLivedMatches.length>0){
  const shown=[...concreteLivedMatches,...voiceMatches].slice(0,2);
  humanSignals.push(`Có giọng điệu chủ thể tự nhiên ("${shown.join('", "')}")`);
 }
 if(quoteMatches.length>0&&!strongPasteDetected){
  humanSignals.push(`Có ${quoteMatches.length} trích dẫn trực tiếp bám sát văn bản`);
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
 if(!strongPasteDetected&&!suspiciousFastInput&&!hasFormattingResidue){
  if((voiceMatches.length>0&&!camouflagedPersonalVoice)||concreteLivedMatches.length>0)humanDeduction+=8;
  if(quoteMatches.length>0&&tier1Matches.length<=1)humanDeduction+=5;
  if(hasHighBurstiness)humanDeduction+=8;
  if(colloquialMatches.length>0||hasMicroImperfection)humanDeduction+=6;
  humanDeduction=clamp(humanDeduction,0,22);
  if(tier1Matches.length>=2||nlxhMatches.length>=2||zeroErrorPolish){
   humanDeduction=Math.round(humanDeduction*0.5);
  }
 }

 let stylometryPercent=clamp(Math.round(10+formattingScore+clichéScore+rhythmScore-humanDeduction),0,100);
 if(wordCount<45&&!hasFormattingResidue&&!strongPasteDetected&&!suspiciousFastInput&&(tier1Matches.length+tier2Info.total+nlxhMatches.length+schoolMatches.length)<3){
  stylometryPercent=Math.min(stylometryPercent,48);
 }

 let confidence='Cao';
 if(wordCount<45){
  confidence=(hasFormattingResidue||strongPasteDetected)&&wordCount>=20?'Trung bình':'Thấp';
 }else if(wordCount<120&&!strongPasteDetected&&!suspiciousFastInput&&!hasFormattingResidue){
  confidence='Trung bình';
 }

 const aiSignals=[];
 if(strongPasteDetected&&cleanTelemetry){
  aiSignals.push(`Phát hiện dán trực tiếp ${cleanTelemetry.maxBurstChars} ký tự (~${Math.round(pastedRatio*100)}% bài làm) trong 1 thao tác`);
 }else if(suspiciousFastInput&&cleanTelemetry){
  aiSignals.push(`Tốc độ nhập văn bản bất thường (${wordCount} từ trong ${cleanTelemetry.activeSeconds}s, ${cleanTelemetry.editCount} lần sửa)`);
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
 if(formulaSteps.count>=4){
  aiSignals.push(`Đi theo ${formulaSteps.count}/6 bước khung công thức văn mẫu (${formulaSteps.labels.slice(0,3).join(', ')})`);
 }
 if(camouflagedPersonalVoice&&aiSignals.length<4){
  aiSignals.push(`Xưng "${voiceMatches[0]}" hình thức nhưng lập luận hoàn toàn khái quát, thiếu trải nghiệm cá nhân`);
 }
 if(lackOfTextualAnchor&&aiSignals.length<4){
  aiSignals.push('Nhận xét khái quát áp vào đề nào cũng đúng, thiếu trích dẫn chi tiết từ ngữ liệu đề bài');
 }
 if(tier1Matches.length>0&&aiSignals.length<4){
  aiSignals.push(`Lặp cụm sáo ngữ AI thường gặp: "${tier1Matches.slice(0,2).join('", "')}"`);
 }
 if((nlxhMatches.length>0||schoolMatches.length>0)&&aiSignals.length<4){
  const combined=cleanTextList([...nlxhMatches,...schoolMatches],3,100);
  aiSignals.push(`Dùng cụm khuôn mẫu NLXH / văn mẫu quen: "${combined.slice(0,2).join('", "')}"`);
 }
 if(tier2Info.total>=2&&(tier2DensityPer100>=2.6||tier2Info.total>=3)&&aiSignals.length<4){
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
  camouflagedPersonalVoice,
  lackOfTextualAnchor,
  triadicPraiseCount,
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
  schoolMatches,
  nlxhMatches,
  formulaStepsCount:formulaSteps.count,
  formulaStepLabels:formulaSteps.labels,
  starterTransitionCount,
  parallelismCount,
  aiPhraseCount,
  telemetry:cleanTelemetry,
  pastedRatio:Number(pastedRatio.toFixed(2)),
  strongPasteDetected,
  suspiciousFastInput,
  wordsPerMinute,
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
 const nlxhSchoolList=cleanTextList([...(analysis.nlxhMatches??[]),...(analysis.schoolMatches??[])],5,100);
 const clichéLine=(analysis.tier1Matches.length||analysis.tier2Matches.length||nlxhSchoolList.length)
  ?[
   analysis.tier1Matches.length?`Cụm AI NLVH (${analysis.tier1Matches.length}): "${analysis.tier1Matches.slice(0,5).join('", "')}"`:'',
   nlxhSchoolList.length?`Cụm sáo ngữ NLXH / văn mẫu (${nlxhSchoolList.length}): "${nlxhSchoolList.slice(0,5).join('", "')}"`:'',
   analysis.tier2Matches.length?`Từ nối công thức (${analysis.tier2Total} lượt, ${analysis.tier2DensityPer100}/100 từ): "${analysis.tier2Matches.slice(0,5).join('", "')}"`:'',
  ].filter(Boolean).join(' | ')
  :'Chưa khớp cụm từ điển cố định';
 const polishParts=[];
 if((analysis.formulaStepsCount??0)>=3)polishParts.push(`khung công thức ${analysis.formulaStepsCount}/6 bước (${(analysis.formulaStepLabels??[]).join(', ')})`);
 if(analysis.zeroErrorPolish)polishParts.push('trau chuốt đồng nhất không lỗi chính tả');
 if(analysis.openingClosingSymmetry)polishParts.push('mở–kết khuôn mẫu');
 if(analysis.rhetoricalQaCount>0)polishParts.push(`${analysis.rhetoricalQaCount} câu hỏi tu từ kiểu AI`);
 const polishLine=polishParts.length?polishParts.join(', '):'Bình thường';
 const humanLine=analysis.humanSignals.length
  ?analysis.humanSignals.join('; ')
  :'Chưa rõ dấu hiệu tự thuật/cảm xúc cá nhân';
 const pasteLine=analysis.telemetry&&analysis.telemetry.pastedEvents>0
  ?`Dán trực tiếp ${analysis.telemetry.pastedEvents} lần, tổng ${analysis.telemetry.pastedChars} ký tự (~${Math.round(analysis.pastedRatio*100)}% bài làm), đoạn dán lớn nhất ${analysis.telemetry.maxBurstChars} ký tự`
  :(analysis.suspiciousFastInput&&analysis.telemetry
   ?`Nhập văn bản tốc độ cao bất thường (${analysis.wordCount} từ trong ${analysis.telemetry.activeSeconds}s, chỉ ${analysis.telemetry.editCount} thao tác sửa)`
   :'Không ghi nhận thao tác dán khối lớn trong trình soạn thảo');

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
 }else if(analysis.suspiciousFastInput){
  calibrated=Math.max(
   calibrated,
   semanticPercent>=45||analysis.stylometryPercent>=45?76:66,
  );
 }

 if(analysis.wordCount<45&&!analysis.hasFormattingResidue&&!analysis.strongPasteDetected&&!analysis.suspiciousFastInput&&analysis.aiPhraseCount<2){
  calibrated=Math.min(calibrated,55);
 }

 if(!analysis.hasFormattingResidue
  &&!analysis.strongPasteDetected
  &&!analysis.suspiciousFastInput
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
   suspiciousFastInput:Boolean(analysis.suspiciousFastInput),
   wordsPerMinute:analysis.wordsPerMinute??null,
  },
  note,
 };
 if(criteria)out.criteria=criteria;
 return out;
}

function splitSentencesPreserve(raw){
 const protectedText=raw.replace(/\b(GS|PGS|TS|ThS|BS|KS|TP|NXB|tr|v\.v|Jr|Sr|Mr|Mrs|Dr)\./gi,'$1\u0000');
 return protectedText
  ?protectedText.split(/(?<=[.!?…])(?=\s|$)|\n+/)
   .map(s=>s.replaceAll('\u0000','.').trim())
   .filter(Boolean)
  :[];
}

function computeVerdictLabel(originalityScore,clicheRiskScore,wordCount){
 if(wordCount<25)return 'Bài viết còn ngắn để soi trọn vẹn';
 if(originalityScore>=72&&clicheRiskScore<=35)return 'Giọng văn riêng nổi bật';
 if(originalityScore>=48)return 'Khá tự nhiên, còn vài chỗ khuôn mẫu';
 return 'Đậm màu văn mẫu / AI, nên viết lại bằng giọng mình';
}

/**
 * Computes an explainable Voice & Originality Mirror analysis for Vietnamese student essays
 * (covering both NLVH literary analysis and NLXH social commentary).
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
 const nlxhCliches=findMatchedPhrases(lower,NLXH_AI_CLICHES);
 const allCliches=cleanTextList([...nlxhCliches,...schoolCliches,...analysis.tier1Matches],18,120);
 const quoteMatches=raw.match(/["“«][^"\n”»]{4,140}["”»]/g)??[];
 const livedPersonalHits=findMatchedPhrases(lower,LIVED_PERSONAL_VOICE_PHRASES);
 const craftHits=findMatchedPhrases(lower,LITERARY_CRAFT_TERMS);
 const sensoryHits=findMatchedPhrases(lower,LITERARY_SENSORY_VERBS);
 const formulaSteps=detectNlxhFormulaSteps(raw,lower);

 const rawSentences=splitSentencesPreserve(raw);
 const starterTransitionCount=rawSentences.filter(s=>NLXH_SENTENCE_STARTERS.test(s.trim())).length;
 const hasMicroImperfection=/[a-zà-ỹ][,;][a-zà-ỹ]/i.test(raw)||/\.{3}/.test(raw)||/!/.test(raw);
 const uniformCleanProse=analysis.wordCount>=70
  &&analysis.sentenceCount>=4
  &&cv!==null
  &&cv<0.28
  &&analysis.commaPerSentence>=1.0
  &&livedPersonalHits.length===0
  &&!hasMicroImperfection;

 const humanAuthenticityDeduction=(!analysis.hasFormattingResidue
  &&livedPersonalHits.length>=2
  &&(nlxhCliches.length+schoolCliches.length+analysis.tier1Matches.length)<=1)
  ?Math.min(22,10+livedPersonalHits.length*4)
  :0;

 const formulaBonus=formulaSteps.count>=4
  ?(formulaSteps.count-2)*8
  :formulaSteps.count===3?6:0;

 const clichéFromLex=Math.min(44,(schoolCliches.length+nlxhCliches.length)*8.5);
 const clicheRiskScore=clamp(
  Math.round(
   analysis.stylometryPercent*0.45
   +clichéFromLex
   +Math.min(26,analysis.tier1Matches.length*8)
   +Math.min(22,starterTransitionCount*5.5)
   +formulaBonus
   +(uniformCleanProse?18:0)
   -humanAuthenticityDeduction,
  ),
  0,
  100,
 );

 let evidenceVoiceScore=24;
 if(quoteMatches.length>0)evidenceVoiceScore+=Math.min(34,quoteMatches.length*14);
 if(livedPersonalHits.length>0)evidenceVoiceScore+=Math.min(28,livedPersonalHits.length*9);
 if(craftHits.length>0&&clicheRiskScore<65)evidenceVoiceScore+=Math.min(16,craftHits.length*6);
 if(sensoryHits.length>0)evidenceVoiceScore+=Math.min(18,sensoryHits.length*6);
 if(clicheRiskScore>=70&&quoteMatches.length===0&&livedPersonalHits.length===0){
  evidenceVoiceScore=Math.min(evidenceVoiceScore,22);
 }
 if(analysis.wordCount<25)evidenceVoiceScore=Math.min(evidenceVoiceScore,64);
 evidenceVoiceScore=clamp(Math.round(evidenceVoiceScore),0,100);

 let originalityScore=clamp(
  Math.round(100-clicheRiskScore*0.72+evidenceVoiceScore*0.18+rhythmDiversityScore*0.10),
  0,
  100,
 );
 if(analysis.wordCount<25){
  originalityScore=clamp(Math.round(45+(originalityScore-50)*0.45),28,72);
 }

 const verdictLabel=computeVerdictLabel(originalityScore,clicheRiskScore,analysis.wordCount);

 const sentences=rawSentences.map((sentenceText,idx)=>{
  const sWords=sentenceText.split(/\s+/).filter(Boolean);
  const sWordCount=sWords.length;
  const sLower=sentenceText.toLowerCase();
  const sSchool=findMatchedPhrases(sLower,SCHOOL_ESSAY_CLICHES);
  const sNlxh=findMatchedPhrases(sLower,NLXH_AI_CLICHES);
  const sTier1=findMatchedPhrases(sLower,TIER1_AI_CLICHES);
  const sTier2=findMatchedPhrases(sLower,TIER2_DISCOURSE_TRANSITIONS);
  const sPersonal=findMatchedPhrases(sLower,LIVED_PERSONAL_VOICE_PHRASES);
  const sCraft=findMatchedPhrases(sLower,LITERARY_CRAFT_TERMS);
  const sSensory=findMatchedPhrases(sLower,LITERARY_SENSORY_VERBS);
  const hasQuote=/["“«][^"\n”»]{3,140}["”»]/.test(sentenceText);
  const hasMd=/\*\*[^*\n]{2,90}\*\*/.test(sentenceText)||/^\s*#{1,4}\s+\S/.test(sentenceText);
  const sEmDash=(sentenceText.match(/\u2014/g)??[]).length;
  const hasParallel=/không chỉ[^.!?\n]{2,70}mà còn/i.test(sentenceText);
  const startsFormula=NLXH_SENTENCE_STARTERS.test(sentenceText.trim());
  const textbookDef=/\b(?:là một phẩm chất|là sự ghi nhớ|được thể hiện qua|mỗi chúng ta cần|ngược lại,\s*những người)\b/i.test(sentenceText);

  const matchedPhrases=cleanTextList(
   [...sNlxh,...sSchool,...sTier1,...(startsFormula?sTier2:[])],
   8,
   110,
  );
  const clichéHitCount=sNlxh.length+sSchool.length+sTier1.length;

  let tag='neutral';
  let reason='Câu chuyển ý hoặc dẫn dắt trung tính, giữ mạch logic bài viết.';
  let tip='Nếu muốn câu sắc nét hơn, thử gắn trực tiếp 1 chi tiết nghệ thuật, trải nghiệm thật hoặc câu hỏi gợi mở.';

  if(hasMd||sEmDash>=2||clichéHitCount>=2||(hasParallel&&clichéHitCount>=1)||(startsFormula&&clichéHitCount>=1)){
   tag='ai_like';
   reason=hasMd
    ?'Câu còn dấu định dạng Markdown hoặc cặp gạch ngang dài dễ gặp ở văn bản AI.'
    :`Câu mang cấu trúc khuôn mẫu rập khuôn (${matchedPhrases.slice(0,3).join(', ')||'mô-típ song hành / chuyển ý công thức'}).`;
   tip='Bỏ khung sáo ngữ; thay bằng quan sát cụ thể từ đời sống hoặc trích dẫn nguyên văn rồi tự lý giải.';
  }else if(clichéHitCount>0||textbookDef||(startsFormula&&!hasQuote&&(sTier2.length>=1||NLXH_SENTENCE_STARTERS.test(sentenceText.trim())))){
   tag='cliche';
   reason=`Có cụm sáo ngữ / mở–chốt kiểu văn mẫu (${matchedPhrases.slice(0,2).join(', ')||'cấu trúc định nghĩa/chuyển ý công thức'}).`;
   tip='Thay câu nói chung chung bằng 1 chi tiết có thật em từng chứng kiến, hoặc 1 từ ngữ đắt rút trực tiếp từ văn bản.';
  }else if(hasQuote||(sPersonal.length>0&&matchedPhrases.length===0)||(sSensory.length>0&&sWordCount>=8)||(sCraft.length>0&&matchedPhrases.length===0&&sPersonal.length>0)){
   tag='authentic';
   reason=hasQuote
    ?'Có dẫn chứng trích trực tiếp từ văn bản kết hợp lập luận riêng.'
    :'Giọng văn tự nhiên, có trải nghiệm/cảm nhận cá nhân chân thực.';
   tip='Giữ mạch viết cụ thể này và có thể đào sâu thêm góc nhìn phản biện của riêng em.';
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
 if(authenticCount>0)voiceStrengths.push(`${authenticCount} câu mang dấu ấn trải nghiệm / cảm nhận riêng.`);
 if(cv!==null&&cv>=0.40)voiceStrengths.push(`Nhịp câu linh hoạt tự nhiên (CV=${cv.toFixed(2)}).`);
 if(lexicalDiversity>=0.62&&totalLexWords>=25)voiceStrengths.push(`Vốn từ đa dạng (${Math.round(lexicalDiversity*100)}% từ không lặp).`);
 if(voiceStrengths.length===0&&analysis.wordCount>=20){
  voiceStrengths.push('Đã hình thành khung ý cơ bản; hãy thêm trải nghiệm thật hoặc trích dẫn nguyên văn để giọng viết bật rõ hơn.');
 }

 const improvementTips=[];
 if(formulaSteps.count>=4){
  improvementTips.push(`Đoạn văn đang đi theo ${formulaSteps.count}/6 bước khung công thức văn mẫu/NLXH (${formulaSteps.labels.slice(0,3).join(', ')}); nên phá vỡ lối viết định nghĩa – liệt kê – hô khẩu hiệu.`);
 }
 if(allCliches.length>0){
  improvementTips.push(`Thay ${allCliches.length} cụm sáo ngữ ("${allCliches.slice(0,2).join('", "')}") bằng quan sát cụ thể từ đời sống hoặc văn bản.`);
 }
 if(quoteMatches.length===0&&livedPersonalHits.length===0&&analysis.wordCount>=25){
  improvementTips.push('Chưa thấy chi tiết trải nghiệm cá nhân hay trích dẫn trong ngoặc kép — hãy kể 1 tình huống thật hoặc trích 1 câu đắt.');
 }
 if(cv!==null&&cv<0.30&&analysis.sentenceCount>=4){
  improvementTips.push(`Độ dài các câu đang khá đều (CV=${cv.toFixed(2)}); thử xen 1 câu ngắn dứt khoát hoặc câu hỏi tu từ.`);
 }
 if(flaggedCount===0&&improvementTips.length===0&&analysis.wordCount>=25){
  improvementTips.push('Giọng văn tự nhiên, ít khuôn mẫu; có thể thử đối chiếu thêm góc nhìn phản biện.');
 }

 return {
  analysisTier:'stylometry_instant',
  originalityScore,
  clicheRiskScore,
  rhythmDiversityScore,
  evidenceVoiceScore,
  lexicalDiversity,
  burstinessCv:cv===null?null:Number(cv.toFixed(2)),
  wordCount:analysis.wordCount,
  sentenceCount:sentences.length,
  formulaStepsCount:formulaSteps.count,
  formulaStepLabels:formulaSteps.labels,
  verdictLabel,
  matchedCliches:allCliches,
  matchedTransitions:analysis.tier2Matches,
  voiceStrengths:voiceStrengths.slice(0,4),
  improvementTips:improvementTips.slice(0,4),
  calibrationNote:CALIBRATION_NOTE,
  sentences,
 };
}

/**
 * Fuses deterministic Tier-1 Stylometry with Tier-2 LLM 6-axis semantic audit
 * so clean-prose AI/NLXH boilerplate reaches >=80% while authentic student prose stays protected.
 */
export function fuseVoiceMirrorWithAi(tier1Report,aiAudit){
 if(!tier1Report||typeof tier1Report!=='object')return tier1Report;
 if(!aiAudit||typeof aiAudit!=='object')return tier1Report;

 const rawPct=Number(aiAudit.formulaicPercent);
 const llmPercent=Number.isFinite(rawPct)?clamp(Math.round(rawPct),0,100):tier1Report.clicheRiskScore;
 const criteria=normalizeCriteria(aiAudit.criteria);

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

 let semanticScore=llmPercent;
 if(criteriaPercent!==null){
  if(criteriaPercent>=llmPercent){
   semanticScore=Math.round(llmPercent*0.35+criteriaPercent*0.65);
  }else if(criteriaPercent<llmPercent-15){
   semanticScore=Math.round(llmPercent*0.55+criteriaPercent*0.45);
  }
 }

 let calibratedRisk=Math.round(semanticScore*0.62+tier1Report.clicheRiskScore*0.38);
 if(tier1Report.clicheRiskScore>=75){
  calibratedRisk=Math.max(calibratedRisk,Math.round(tier1Report.clicheRiskScore*0.92));
 }
 if(criteriaPercent!==null&&criteriaPercent>=78){
  calibratedRisk=Math.max(calibratedRisk,Math.round(criteriaPercent*0.94));
 }

 const humanSignals=cleanTextList(aiAudit.humanSignals??[],3,220);
 const signals=cleanTextList(aiAudit.signals??[],4,220);

 if(tier1Report.wordCount<45&&tier1Report.clicheRiskScore<45){
  calibratedRisk=Math.min(calibratedRisk,55);
 }
 if(tier1Report.clicheRiskScore<=28&&humanSignals.length>=2&&semanticScore<=52){
  calibratedRisk=Math.min(calibratedRisk,30);
 }

 const clicheRiskScore=clamp(calibratedRisk,0,100);
 let originalityScore=clamp(
  Math.round(100-clicheRiskScore*0.72+tier1Report.evidenceVoiceScore*0.18+tier1Report.rhythmDiversityScore*0.10),
  0,
  100,
 );
 if(tier1Report.wordCount<25){
  originalityScore=clamp(Math.round(45+(originalityScore-50)*0.45),28,72);
 }

 const flaggedMap=new Map();
 if(Array.isArray(aiAudit.flaggedSentences)){
  for(const item of aiAudit.flaggedSentences){
   if(!item||typeof item!=='object')continue;
   const idx=Number(item.index);
   if(!Number.isInteger(idx)||idx<0)continue;
   const tag=['authentic','cliche','ai_like','neutral'].includes(String(item.tag??'').trim())
    ?String(item.tag).trim()
    :null;
   if(!tag)continue;
   flaggedMap.set(idx,{
    tag,
    reason:typeof item.reason==='string'?item.reason.trim().slice(0,260):'',
    tip:typeof item.tip==='string'?item.tip.trim().slice(0,260):'',
   });
  }
 }

 const sentList=tier1Report.sentences??[];
 const isOneBased=!flaggedMap.has(0)&&sentList.length>0&&flaggedMap.has(sentList.length);
 const sentences=sentList.map((s,idx)=>{
  const auditS=flaggedMap.get(isOneBased?idx+1:idx);
  if(!auditS)return s;
  const shouldUpgradeTag=s.tag==='neutral'||(s.tag==='cliche'&&auditS.tag==='ai_like');
  return {
   ...s,
   tag:shouldUpgradeTag?auditS.tag:s.tag,
   reason:auditS.reason||s.reason,
   tip:auditS.tip||s.tip,
  };
 });

 const verdictLabel=computeVerdictLabel(originalityScore,clicheRiskScore,tier1Report.wordCount);
 const mergedStrengths=cleanTextList([...(humanSignals),...(tier1Report.voiceStrengths??[])],4,220);
 const mergedTips=cleanTextList([...(signals),...(tier1Report.improvementTips??[])],4,220);

 const out={
  ...tier1Report,
  analysisTier:'hybrid_ai',
  clicheRiskScore,
  originalityScore,
  verdictLabel,
  aiConfidence:['Thấp','Trung bình','Cao'].includes(aiAudit.confidence)?aiAudit.confidence:'Trung bình',
  aiSummary:typeof aiAudit.summary==='string'&&aiAudit.summary.trim()?aiAudit.summary.trim().slice(0,360):'',
  voiceStrengths:mergedStrengths,
  improvementTips:mergedTips,
  sentences,
 };
 if(criteria)out.aiCriteria=criteria;
 return out;
}
