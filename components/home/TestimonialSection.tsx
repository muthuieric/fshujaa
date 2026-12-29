import { getT } from "@/lib/i18n/server";
import React from 'react';
import Testimonial from './Testimonial';
import st1 from '@/public/st1.jpeg'; 
import st2 from '@/public/st2.jpeg';
import st3 from '@/public/st3.jpeg';

const TestimonialsSection = async () => {
  const t = await getT();
  return (
  <section className="py-12 ">
    <div className="max-w-6xl mx-auto text-center">
      <h2 className="text-3xl font-bold mb-8 md:text-3xl text-shujaa md:mb-6">{t("What Our Users Say")}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        <Testimonial
          name="John Kimani"
          imageSrc={st1}
          quote="This platform has transformed the way I learn new skills. Highly recommend!"
        />
        <Testimonial
          name="Jane Ndunge"
          imageSrc={st2}
          quote="An invaluable resource for professional development. The courses are top-notch."
        />
        <Testimonial
          name="Johnson Ochieng"
          imageSrc={st3}
          quote="I love the interactive learning approach. It's engaging and effective."
        />
      </div>
    </div>
  </section>
  );
};

export default TestimonialsSection;