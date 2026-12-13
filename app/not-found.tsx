import Link from "next/link";
export default function NotFound() {
  return <main className="resume-sheet"><p className="folio-label">404</p><h1>Page missing.</h1><p>This address doesn’t lead to a portfolio study.</p><Link className="folio-button" href="/">Return home</Link></main>;
}
