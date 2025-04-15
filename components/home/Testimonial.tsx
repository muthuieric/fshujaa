import Image from 'next/image';
import { StaticImport } from 'next/dist/shared/lib/get-img-props';

interface TestimonialProps {
  name: string;
  imageSrc: string | StaticImport; // Allow both string paths and static imports
  quote: string;
}

const Testimonial: React.FC<TestimonialProps> = ({ name, imageSrc, quote }) => (
  <div className="flex flex-col items-center p-6 bg-white rounded-lg shadow-lg">
    <div className="w-24 h-24 relative mb-4">
      <Image
        src={imageSrc}
        alt={name}
        fill
        sizes="(max-width: 768px) 100px, (max-width: 1200px) 150px, 200px" // Adjust values!
        className="rounded-full object-cover"
      />
    </div>
    <p className="text-lg font-semibold text-gray-800">{name}</p>
    <p className="text-center text-gray-700 mt-4">{quote}</p>
  </div>
);

export default Testimonial;