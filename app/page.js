import ProductLandingPage from "./components/product-landing-page";
import { PRODUCTS } from "./product-data";

const PRODUCT = PRODUCTS[0];

export const metadata = {
  title: `${PRODUCT.name} | ${PRODUCT.brand}`,
  description: PRODUCT.description,
  keywords: [PRODUCT.name, "Mini Room Heater", PRODUCT.brand],
  openGraph: {
    type: "website",
    locale: "bn_BD",
    siteName: PRODUCT.brand,
    title: `${PRODUCT.name} | ${PRODUCT.brand}`,
    description: PRODUCT.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${PRODUCT.name} | ${PRODUCT.brand}`,
    description: PRODUCT.description,
  },
};

export const viewport = {
  themeColor: "#ffffff",
};

export default function Page() {
  return <ProductLandingPage productId={PRODUCT.id} />;
}
