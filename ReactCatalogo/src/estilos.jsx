import { InputAdornment } from '@mui/material';

/* Paleta do HTML original */
export const cores = {
  paper: '#FAF8F5',
  parchment: '#F3EFEA',
  ink: '#1F2937',
  muted: '#6B7280',
  borderWarm: '#E5E0D8',
  library: '#1B4332',
  libraryHover: '#163528',
  bookmark: '#B45309',
  bookmarkHover: '#92400E',
};

export const campo = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    backgroundColor: 'rgba(250, 248, 245, 0.6)',
    fontSize: '0.875rem',
    color: cores.ink,
    fontFamily: 'inherit',
    transition: 'background-color .2s, box-shadow .2s',
    '& fieldset': { borderColor: cores.borderWarm, transition: 'border-color .2s' },
    '&:hover fieldset': { borderColor: '#D6CFC4' },
    '&.Mui-focused': {
      backgroundColor: '#fff',
      boxShadow: '0 0 0 3px rgba(27, 67, 50, 0.15)',
    },
    '&.Mui-focused fieldset': { borderColor: cores.library, borderWidth: '1px' },
    '&.Mui-error fieldset': { borderColor: '#EF4444' },
    '&.Mui-error.Mui-focused': { boxShadow: '0 0 0 3px rgba(239, 68, 68, 0.15)' },
  },
  '& .MuiOutlinedInput-input': {
    padding: '10px 14px 10px 0',
    '&::placeholder': { color: cores.muted, opacity: 0.6 },
  },
  '& .MuiInputAdornment-positionStart': { color: cores.muted, ml: '2px' },
  '& .MuiFormHelperText-root': { mx: 0, mt: '6px', fontSize: '0.75rem', fontFamily: 'inherit' },
};

export const iconeCampo = { fontSize: 17 };


export const comIcone = (Icone, fim) => ({
  input: {
    startAdornment: (
      <InputAdornment position="start">
        <Icone sx={iconeCampo} />
      </InputAdornment>
    ),
    ...(fim && { endAdornment: <InputAdornment position="end">{fim}</InputAdornment> }),
  },
});

/* Estilo base dos botões principais */
export const botaoPrincipal = (cor, corHover) => ({
  py: '12px',
  borderRadius: '12px',
  bgcolor: cor,
  color: '#fff',
  fontFamily: 'inherit',
  fontSize: '0.875rem',
  fontWeight: 600,
  textTransform: 'none',
  boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
  transition: 'all .2s',
  '&:hover': { bgcolor: corHover, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  '&:active': { transform: 'scale(0.99)' },
  '&.Mui-disabled': { bgcolor: cor, color: '#fff', opacity: 0.8 },
  '& .MuiButton-startIcon svg, & .MuiButton-endIcon svg': { fontSize: 17 },
});

export const classeCartao =
  'w-full rounded-2xl bg-white p-6 sm:p-7 shadow-[0_12px_36px_-8px_rgba(27,67,50,0.08),0_4px_12px_-2px_rgba(31,41,55,0.04)]';

export function Rotulo({ htmlFor, children }) {
  return (
    <label
      htmlFor={htmlFor}
      className="block text-xs font-semibold uppercase tracking-wider text-[#1F2937]/80"
    >
      {children}
    </label>
  );
}
