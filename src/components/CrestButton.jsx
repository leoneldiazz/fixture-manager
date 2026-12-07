import { useCallback, useRef } from 'react';
import { placeholderCrest } from '../utils/crest.js';

export default function CrestButton({ team, src, onChange }) {
  const inputRef = useRef(null); // referencia directa al <input type="file"> oculto

  const open = useCallback(() => inputRef.current?.click(), []);

  // Redimensiona la imagen a 96×96 para que ocupe poco en localStorage.
  const handleFile = useCallback(
    (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const size = 96;
          const k = Math.min(size / img.width, size / img.height);
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          canvas.getContext('2d').drawImage(img, (size - img.width * k) / 2, (size - img.height * k) / 2, img.width * k, img.height * k);
          onChange(team, canvas.toDataURL('image/png'));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    },
    [team, onChange],
  );

  return (
    <>
      <button type="button" className="crest" onClick={open} title={`Cambiar escudo de ${team}`} aria-label={`Cambiar escudo de ${team}`}>
        <img src={src || placeholderCrest(team)} alt="" />
      </button>
      <input ref={inputRef} type="file" accept="image/*" hidden onChange={handleFile} />
    </>
  );
}
