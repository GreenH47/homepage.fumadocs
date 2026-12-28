import { TESTIMONIALS } from './data';
import Tag from './components/tag';
import TestimonialDetails from './components/testimonial-details';
import Container from './components/container';

const TestimonialsSection = () => {
  return (
    <Container id="recommendations">
      <h2 className="self-center">
        <Tag label="Recommendations" />
      </h2>

      <div className="mx-auto grid w-full max-w-2xl gap-6 lg:max-w-none lg:grid-cols-3">
        {TESTIMONIALS.map((testimonial) => (
          <TestimonialDetails key={testimonial.link} {...testimonial} />
        ))}
      </div>
    </Container>
  );
};

export default TestimonialsSection;
