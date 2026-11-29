import Link from "next/link";

export default function RootNotFound() {
  return (
    <html lang="ar" dir="rtl">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: "24px",
          backgroundColor: "#f5f6f4",
          color: "#0d0d0d",
          fontFamily: "system-ui, -apple-system, 'Segoe UI', Tahoma, sans-serif",
        }}
      >
        <main
          style={{
            maxWidth: "460px",
            width: "100%",
            backgroundColor: "#ffffff",
            border: "1px solid #dfe3df",
            borderRadius: "4px",
            padding: "40px 32px",
            textAlign: "center",
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: "12px",
              fontWeight: 600,
              letterSpacing: "0.16em",
              color: "#2f4a3c",
            }}
          >
            404
          </p>
          <h1
            style={{
              margin: "12px 0 8px",
              fontSize: "26px",
              fontWeight: 500,
              lineHeight: 1.3,
            }}
          >
            الصفحة غير موجودة
          </h1>
          <p
            style={{
              margin: "0 0 24px",
              fontSize: "14px",
              color: "#676762",
              lineHeight: 1.7,
            }}
          >
            Page not found. Choose your preferred language to continue to Yumn
            Investment.
          </p>
          <div
            style={{
              display: "flex",
              gap: "12px",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <Link
              href="/ar"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "44px",
                padding: "0 22px",
                borderRadius: "4px",
                backgroundColor: "#0d0d0d",
                color: "#ffffff",
                textDecoration: "none",
                fontSize: "14px",
                fontWeight: 500,
              }}
            >
              العربية
            </Link>
            <Link
              href="/en"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "44px",
                padding: "0 22px",
                borderRadius: "4px",
                border: "1px solid #dfe3df",
                backgroundColor: "#ffffff",
                color: "#0d0d0d",
                textDecoration: "none",
                fontSize: "14px",
                fontWeight: 500,
              }}
            >
              English
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
