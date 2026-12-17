export function summarize(samples,sent){
  const sorted=samples.toSorted((a,b)=>a-b)
  const at=q=>sorted.length?Math.round(sorted[Math.ceil(sorted.length*q)-1]):null
  const jitter=samples.slice(1).reduce((sum,value,i)=>sum+Math.abs(value-samples[i]),0)
  return {median:at(.5),p95:at(.95),jitter:samples.length>1?Math.round(jitter/(samples.length-1)):null,
    unanswered:sent-samples.length,sent}
}
