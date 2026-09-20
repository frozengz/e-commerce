import { useEffect, useState } from "react";

type AvatarProps = {
  name: string;
  src?: string | null;
  size?: number;
};

// Тёмные оттенки, на которых белая буква всегда читается
const FALLBACK_COLORS = ["#0e6b5e", "#7a4b1f", "#3d4f8a", "#8a3d5c", "#4a5d23", "#5a4a8a"];

function colorFor(name: string): string {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return FALLBACK_COLORS[hash % FALLBACK_COLORS.length];
}

/** Фото пользователя. Если фото нет или оно не загрузилось — кружок с первой буквой имени. */
export default function Avatar({ name, src, size = 40 }: AvatarProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const dimensions = { width: size, height: size };

  if (src && !failed) {
    return <img className="avatar" src={src} alt="" style={dimensions} onError={() => setFailed(true)} />;
  }

  return (
    <span
      className="avatar"
      aria-hidden="true"
      style={{ ...dimensions, fontSize: size * 0.42, background: colorFor(name) }}
    >
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}
