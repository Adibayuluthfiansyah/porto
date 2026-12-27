import type { ComponentProps } from "react";

const token = /(\/\/[^\n]*|#[^\n]*|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:let|var|import|from|const|type|match|fn|pub|async|await|export|default|interface|function|return|if|for|while|else|class|def|struct|true|false|null|\d+)\b)/g;

export default function Code({className,children,...props}:ComponentProps<"code">) {
  if(!className?.startsWith("language-") || typeof children!=="string")return <code className={className} {...props}>{children}</code>;
  return <code {...props} className={className}>{children.split(token).map((part,i)=>{
    if(i%2===0)return part;
    const kind=/^(#|\/\/)/.test(part)?"comment":/^["']/.test(part)?"quote":"keyword";
    return <span key={i} className={kind}>{part}</span>
  })}</code>
}
