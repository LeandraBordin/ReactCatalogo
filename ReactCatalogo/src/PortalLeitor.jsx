import { useState } from 'react';
import { Fade } from '@mui/material';
import LoginLeitor from './LoginLeitor';
import CadastroLeitor from './CadastroLeitor';


export default function PortalLeitor({ onLoginSuccess, erroSessao = '' }) {
  const [modo, setModo] = useState('login');
  const [emailCadastrado, setEmailCadastrado] = useState('');
  const [aviso, setAviso] = useState('');

  const irParaCadastro = () => {
    setAviso('');
    setModo('cadastro');
  };

  const irParaLogin = () => setModo('login');

  const aoCadastrar = (email, nome) => {
    const primeiroNome = nome.trim().split(' ')[0];
    setEmailCadastrado(email);
    setAviso(`Cartão emitido para ${primeiroNome}! Agora é só entrar com sua senha.`);
    setModo('login');
  };

  return (
    <section className="col-span-3 flex min-h-screen w-full items-center justify-center bg-[#FAF8F5] p-6">
      <Fade in key={modo} timeout={350}>
        <div className="w-full max-w-2xl">
          {modo === 'login' ? (
            <LoginLeitor
              onIrParaCadastro={irParaCadastro}
              onLoginSuccess={onLoginSuccess}
              emailInicial={emailCadastrado}
              aviso={aviso}
              erroSessaoInicial={erroSessao}
            />
          ) : (
            <CadastroLeitor onIrParaLogin={irParaLogin} onCadastrado={aoCadastrar} />
          )}
        </div>
      </Fade>
    </section>
  );
}
