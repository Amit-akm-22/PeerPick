export default function PriceTag({ price, lg = false }) {
  const formatted = typeof price === 'number' 
    ? '₹' + price.toLocaleString('en-IN') 
    : price;

  return (
    <span className={`price-tag ${lg ? 'price-tag-lg' : 'text-sm'}`}>
      {formatted}
    </span>
  );
}
