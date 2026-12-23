import { Suspense } from 'react';
import ConfettiBurst from './ConfettiBurst';

export const revalidate = 60;

const numberFormatter = new Intl.NumberFormat('pt-BR');

const statsFallback = (
  <strong className="stats-value stats-loading" aria-busy="true">
    Carregando...
  </strong>
);

async function getTotalPublishedContents() {
  try {
    const response = await fetch(
      'https://www.tabnews.com.br/api/v1/contents?per_page=1&strategy=new',
      {
        next: { revalidate: 60 },
        signal: AbortSignal.timeout(5000),
      }
    );

    const totalRowsHeader = response.ok
      ? response.headers.get('x-pagination-total-rows')
      : null;

    response.body?.cancel().catch(() => {});

    if (totalRowsHeader === null) {
      return null;
    }

    const totalRows = Number.parseInt(totalRowsHeader, 10);

    return Number.isNaN(totalRows) ? null : totalRows;
  } catch {
    return null;
  }
}

async function PublishedContentsCount() {
  const totalContents = await getTotalPublishedContents();
  const formattedTotal =
    totalContents !== null ? numberFormatter.format(totalContents) : null;

  return (
    <strong className="stats-value">
      {formattedTotal ?? 'Indisponível no momento'}
    </strong>
  );
}

export default function HomePage() {
  return (
    <>
      <ConfettiBurst />
      <main>
        <div className="badge">TabNews</div>
        <h1>Em construção</h1>
        <p className="lead">
          Estamos neste exato momento reconstruindo o TabNews, um lugar na
          internet para quem trabalha com tecnologia e precisa consumir
          conteúdos com valor concreto.
        </p>

        <div className="stats-card">
          <span className="stats-label">
            Total de conteúdos publicados no TabNews
          </span>
          <Suspense fallback={statsFallback}>
            <PublishedContentsCount />
          </Suspense>
        </div>

        <a
          className="cta-link"
          href="https://www.tabnews.com.br"
          target="_blank"
          rel="noopener noreferrer"
        >
          Acessar o site oficial do TabNews
        </a>
      </main>
    </>
  );
}
