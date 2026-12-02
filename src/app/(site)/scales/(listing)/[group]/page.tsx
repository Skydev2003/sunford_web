import { categoryListingRoute } from "@/features/catalog/components/category-listing-route";

const route = categoryListingRoute("scales");

export const { generateStaticParams, generateMetadata } = route;

export const instant = false;
export default route.Page;
