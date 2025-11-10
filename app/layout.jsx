import './globals.css';

export const metadata = {
  title: 'Origens Essenciais',
  description: 'Controle de estoque e relatórios de sabonetes em PWA.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body className="bg-rose-50 text-rose-900 min-h-screen">
        <main className="max-w-screen-md mx-auto p-4">
          {children}
        </main>
      </body>
    </html>
  );
}