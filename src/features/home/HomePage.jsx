import AboutUniqueCo from "./Aboutus";
import Herosection from "./Herosection";
import NewsletterSection from "./NewsletterSection";
import ShopByCategory from "./ShopByCategory";
import WhyChooseUs from "./WhyChooseUs";

export default function HomePage() {
  return (
    <>
      <Herosection/>
      <WhyChooseUs/>
      <ShopByCategory/>
      <AboutUniqueCo/>
      <NewsletterSection/>
    </>
  );
}