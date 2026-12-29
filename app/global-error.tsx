"use client";

/** The last resort, for when the site's own layout fails. It can't rely on any other part of the site. */
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "sans-serif", textAlign: "center", padding: "6rem 1.5rem" }}>
        <title>Something went wrong | F-Shujaa</title>
        <h1>Something went wrong</h1>
        <p>Try again, or come back in a few minutes.</p>
        <p lang="sw">Jaribu tena, au rudi baada ya dakika chache.</p>
        <button onClick={() => window.location.reload()} style={{ padding: "0.6rem 1.2rem", fontSize: "1rem" }}>Try again</button>
        {error.digest && <p style={{ fontSize: "0.8rem" }}>{error.digest}</p>}
      </body>
    </html>
  );
}
