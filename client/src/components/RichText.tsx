import { Fragment } from "react";

/** Превращает `фрагменты в обратных кавычках` внутри переводимой строки в <code>. */
export default function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split("`").map((part, index) =>
        index % 2 === 1 ? <code key={index}>{part}</code> : <Fragment key={index}>{part}</Fragment>,
      )}
    </>
  );
}
