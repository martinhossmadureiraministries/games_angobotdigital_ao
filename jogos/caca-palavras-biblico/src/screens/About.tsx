import { ArrowLeft } from 'lucide-react'
import logo from '../assets/angobot-slogan.webp'
import { BIBLE } from '../data/levels'

/** Tudo o que vai dentro do jogo e pede que a licença o acompanhe. */
const licences = import.meta.glob<string>(
  '/node_modules/{react,react-dom,scheduler,lucide-react,tailwindcss,@capacitor/core,@capacitor/app,@fontsource/lilita-one,@fontsource/nunito}/LICENSE',
  { eager: true, exhaustive: true, import: 'default', query: '?raw' }
)

export function About({ onBack }: { onBack: () => void }) {
  return (
    <section className="options-wrap">
      <div className="wood options-panel">
        <div className="paper options-paper about-paper">
          <img
            className="about-logo"
            src={logo}
            alt="AngoBot Digital AO. O teu parceiro no mundo digital."
          />
          <div className="options-head">
            <h2>Caça-Palavras Bíblico</h2>
            <p>
              Desenvolvido por <strong>AngoBot Digital AO</strong>
              <br />
              Cuito, Bié, Angola
              <br />
              <a href="mailto:angobotdigital@gmail.com">angobotdigital@gmail.com</a>
            </p>
          </div>
          <dl className="about-list">
            <div>
              <dt>Mascote</dt>
              <dd>
                O Peregrino Angobot, em roupas de tempos bíblicos: respira, pisca e inclina-se
                quando pedes uma dica. As quatro roupas abrem com as estrelas da Aventura.
              </dd>
            </div>
            <div>
              <dt>Modos de jogo</dt>
              <dd>
                Aventura, com 40 etapas em seis capítulos, chefes e estrelas; Clássico, com as
                histórias à escolha; Escola, sem tempo, com filtro por capítulo e uma pergunta no
                fim; Desafio, um minuto por tabuleiro; e Diário, um tabuleiro por dia.
              </dd>
            </div>
            <div>
              <dt>Colecção</dt>
              <dd>
                Um cartão por história, um por dia de Diário e nove dourados — três dos baús e seis
                dos chefes de capítulo. As estrelas dão moedas, e as moedas compram dicas.
              </dd>
            </div>
            <div>
              <dt>Texto bíblico</dt>
              <dd>{BIBLE.full}. Domínio público, com a grafia actualizada.</dd>
            </div>
            <div>
              <dt>Letras, ícones e programas</dt>
              <dd>
                Lilita One e Nunito, Lucide, React e Capacitor.
                <details>
                  <summary>Ver as licenças</summary>
                  {Object.entries(licences).map(([file, text]) => (
                    <section key={file} lang="en">
                      <h3>{file.replace('/node_modules/', '').replace('/LICENSE', '')}</h3>
                      <pre>{text}</pre>
                    </section>
                  ))}
                </details>
              </dd>
            </div>
            <div>
              <dt>Versão</dt>
              <dd>{__APP_VERSION__}</dd>
            </div>
          </dl>
          <p className="about-rights">© 2026 AngoBot Digital AO. Todos os direitos reservados.</p>
          <button className="green panel-foot" onClick={onBack}>
            <ArrowLeft size={20} /> Voltar
          </button>
        </div>
      </div>
    </section>
  )
}
