export const metadata = { title: "Football Intelligence - Flashscore & Sports Mole" };
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <script src="https://tailwindcss.com"></script>
      </head>
      <body className="bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
