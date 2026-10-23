"use client";

export default function GlobalError({ retry }: {
  error: Error & { digest?: string };
  retry: () => void;
  reset: () => void;
}) {
  return (
    <html lang="en">
      <head>
        <title>ScrapMart recovery</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>{`
          * { box-sizing: border-box; }
          body { margin: 0; background: #f5f8f7; color: #193d2a; font-family: system-ui, sans-serif; line-height: 1.6; }
          main { width: 100%; max-width: 720px; margin: 0 auto; padding: 48px 16px; }
          section { padding: clamp(20px, 5vw, 40px); border: 1px solid #dfe8e2; border-radius: 20px; background: #fff; }
          h1 { margin: 0; font-size: clamp(28px, 5vw, 38px); line-height: 1.2; overflow-wrap: anywhere; }
          p { color: #52675b; }
          nav { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 24px; }
          button, a { display: inline-flex; min-height: 46px; max-width: 100%; align-items: center; justify-content: center; padding: 10px 16px; border: 1px solid #dce7df; border-radius: 11px; background: #fff; color: #315c44; font: inherit; font-weight: 600; text-decoration: none; cursor: pointer; }
          button { background: #087b40; border-color: #087b40; color: #fff; }
          button:hover { background: #066536; }
          a:hover { background: #f0f7f3; }
          button:focus-visible, a:focus-visible { outline: 3px solid #087b40; outline-offset: 3px; }
        `}</style>
      </head>
      <body>
        <main>
          <section aria-labelledby="global-error-title">
            <h1 id="global-error-title">ScrapMart couldn’t load.</h1>
            <p>Try loading ScrapMart again. If the problem continues, you can try another page.</p>
            <p>Unsaved changes may need to be entered again.</p>
            <nav aria-label="Recovery actions">
              <button type="button" onClick={() => retry()}>Try again</button>
              <a href="/marketplace">Marketplace</a>
              {/* Full-document navigation must work independently of the failed app router. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href="/">Home</a>
            </nav>
          </section>
        </main>
      </body>
    </html>
  );
}
