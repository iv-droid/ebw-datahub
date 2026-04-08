UPDATE experts SET 
  title = 'BestSelling Author & Stop Self-Sabotage Expert',
  bio = 'Pat Pearson, MSSW, is a bestselling author, psychotherapist, and internationally recognized expert on self-sabotage. With over 30 years of experience, she has helped thousands of entrepreneurs, executives, and high-achievers overcome the unconscious patterns that hold them back. Her groundbreaking book "Stop Self-Sabotage" has transformed how people understand and overcome their inner obstacles. Pat hosts "Stop Self Sabotage" every Tuesday at 6PM CST on ONE TV.',
  expertise = ARRAY['Self-Sabotage', 'Mindset', 'Psychology', 'Executive Coaching', 'Author', 'Speaker'],
  image_url = '/experts/pat-pearson.jpg',
  primary_role = 'Expert & Author',
  industry = 'Personal Development',
  location = 'United States',
  is_available = true,
  show_pricing = true,
  hourly_rate = 250,
  rate_currency = 'USD',
  updated_at = now()
WHERE id = 'd18c05c1-7b0e-43a8-a251-ee8f108d4142';