import { TESTIMONIALS } from './data';
import Tag from './components/tag';
import TestimonialDetails from './components/testimonial-details';
import Container from './components/container';

const TestimonialsSection = () => {
  return (
    <Container id="recommendations">
      <div className="flex flex-col items-center gap-4">
        <h2>
          <Tag label="Recommendations" />
        </h2>
        <p className="max-w-xl text-center text-lg font-bold md:text-xl">
          Nice things people have said about me:
        </p>
      </div>

      <div className="mx-auto grid w-full max-w-2xl gap-6 lg:max-w-none lg:grid-cols-3">
        {TESTIMONIALS.map((testimonial) => (
          <TestimonialDetails key={testimonial.link} {...testimonial} />
        ))}
      </div>
    </Container>
  );
};

export default TestimonialsSection;
