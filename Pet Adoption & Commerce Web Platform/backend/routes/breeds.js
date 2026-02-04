const express = require('express');
const router = express.Router();

// Simple breeds data (you can move this to a database later)
const breeds = {
  dog: [
    { name: 'Golden Retriever', description: 'Friendly, intelligent, and devoted. Excellent family dogs known for their patience and gentle nature. Great with children and other pets.' },
    { name: 'German Shepherd', description: 'Loyal, confident, and courageous. Highly intelligent working dogs. Excellent guard dogs and family protectors. Require regular exercise and mental stimulation.' },
    { name: 'Labrador Retriever', description: 'Energetic, friendly, and outgoing. One of the most popular family dogs. Great with kids, easy to train, and love to play fetch and swim.' },
    { name: 'French Bulldog', description: 'Adaptable, playful, and smart. Perfect for apartment living. Low exercise needs but high affection. Known for their bat-like ears and charming personalities.' },
    { name: 'Bulldog', description: 'Calm, courageous, and friendly. Gentle with children despite their tough appearance. Low energy dogs perfect for relaxed households. Require minimal exercise.' },
    { name: 'Beagle', description: 'Friendly, curious, and merry. Great family dogs with a strong sense of smell. Energetic and playful, they love outdoor activities and are excellent with children.' },
    { name: 'Poodle', description: 'Intelligent, active, and proud. Available in standard, miniature, and toy sizes. Hypoallergenic coat makes them great for allergy sufferers. Highly trainable.' },
    { name: 'Rottweiler', description: 'Confident, calm, and courageous. Loyal family protectors. Require early socialization and training. Strong and powerful, they need regular exercise.' },
    { name: 'Yorkshire Terrier', description: 'Bold, confident, and intelligent. Small but feisty. Great for apartment living. Low shedding coat but requires regular grooming. Perfect companion dogs.' },
    { name: 'Dachshund', description: 'Friendly, curious, and spunky. Known for their long bodies and short legs. Brave and independent. Great watchdogs despite their small size. Love to dig and explore.' },
    { name: 'Siberian Husky', description: 'Outgoing, mischievous, and loyal. High energy dogs that need lots of exercise. Beautiful thick coats and striking blue or multi-colored eyes. Great for active families.' },
    { name: 'Boxer', description: 'Playful, energetic, and loyal. Great with children and families. Require regular exercise. Known for their expressive faces and boundless energy. Protective of their families.' },
    { name: 'Shih Tzu', description: 'Affectionate, outgoing, and alert. Small companion dogs perfect for apartment living. Long, flowing coat requires regular grooming. Gentle and friendly with everyone.' },
    { name: 'Border Collie', description: 'Intelligent, energetic, and work-oriented. Considered one of the smartest dog breeds. Require lots of mental and physical stimulation. Excellent for active owners.' },
    { name: 'Great Dane', description: 'Friendly, patient, and dependable. Gentle giants despite their large size. Great with children. Require space due to their size. Known as the "Apollo of dogs".' }
  ],
  cat: [
    { name: 'Persian', description: 'Calm, gentle, and sweet-natured. Long, luxurious coat requires daily grooming. Quiet and dignified. Perfect indoor cats that enjoy a peaceful environment.' },
    { name: 'Siamese', description: 'Vocal, social, and affectionate. Known for their distinctive color points and blue eyes. Very talkative and demand attention. Form strong bonds with their owners.' },
    { name: 'Maine Coon', description: 'Gentle giants with friendly personalities. Large, rugged cats with tufted ears. Intelligent and playful. Great with children and other pets. Adaptable to various environments.' },
    { name: 'British Shorthair', description: 'Calm, easygoing, and independent. Dense, plush coat. Not overly demanding but enjoy companionship. Perfect for families and first-time cat owners.' },
    { name: 'Ragdoll', description: 'Docile, gentle, and affectionate. Known for going limp when picked up. Large, beautiful cats with striking blue eyes. Very social and love human interaction.' },
    { name: 'Bengal', description: 'Active, playful, and intelligent. Wild-looking with leopard-like spots. High energy and need lots of stimulation. Love to climb and explore. Not for sedentary owners.' },
    { name: 'Scottish Fold', description: 'Sweet, calm, and adaptable. Known for their unique folded ears. Gentle and quiet. Great with children and other pets. Easygoing personality.' },
    { name: 'Sphynx', description: 'Outgoing, friendly, and energetic. Hairless breed that requires special care. Very social and attention-seeking. Need regular bathing. High metabolism keeps them warm.' },
    { name: 'Russian Blue', description: 'Gentle, quiet, and reserved. Beautiful silver-blue coat. Shy with strangers but affectionate with family. Intelligent and playful. Low maintenance grooming.' },
    { name: 'Abyssinian', description: 'Active, curious, and playful. One of the oldest cat breeds. Athletic and love to climb. Very social and interactive. Require mental stimulation and playtime.' },
    { name: 'American Shorthair', description: 'Easygoing, friendly, and adaptable. Low maintenance with short coat. Great family cats. Healthy and long-lived. Perfect for first-time cat owners.' },
    { name: 'Norwegian Forest Cat', description: 'Independent, intelligent, and friendly. Thick, water-resistant coat. Natural climbers and hunters. Adaptable to cold climates. Gentle giants with playful personalities.' },
    { name: 'Exotic Shorthair', description: 'Calm, gentle, and affectionate. Persian-like appearance with shorter coat. Less grooming needed than Persians. Sweet and quiet. Perfect lap cats.' },
    { name: 'Oriental Shorthair', description: 'Social, intelligent, and vocal. Slender and elegant. Very active and playful. Form strong bonds with owners. Require lots of attention and interaction.' },
    { name: 'Turkish Angora', description: 'Intelligent, playful, and social. Long, silky coat. Very active and athletic. Love to climb and explore. Affectionate and form strong bonds with families.' }
  ],
  bird: [
    { name: 'Budgerigar (Budgie)', description: 'Small, colorful, and social parakeets. Easy to train and can learn to talk. Great for beginners. Require social interaction and mental stimulation.' },
    { name: 'Cockatiel', description: 'Friendly, gentle, and affectionate. Known for their crest and whistling abilities. Great companions that enjoy human interaction. Relatively easy to care for.' },
    { name: 'Canary', description: 'Beautiful singers with vibrant colors. Independent and don\'t require as much handling. Perfect for those who enjoy bird songs. Low maintenance pets.' },
    { name: 'Lovebird', description: 'Small, intelligent, and social. Form strong bonds with their owners. Active and playful. Require daily interaction and mental stimulation. Colorful and charming.' },
    { name: 'African Grey Parrot', description: 'Highly intelligent and excellent talkers. Require lots of mental stimulation and social interaction. Long-lived companions. Need experienced owners.' },
    { name: 'Finch', description: 'Small, active, and social birds. Best kept in pairs or groups. Low maintenance and quiet. Perfect for those who enjoy watching birds rather than handling them.' }
  ],
  rabbit: [
    { name: 'Holland Lop', description: 'Small, friendly, and gentle. Known for their floppy ears. Great family pets. Require regular grooming and social interaction. Perfect for indoor living.' },
    { name: 'Netherland Dwarf', description: 'Tiny, energetic, and playful. One of the smallest rabbit breeds. Require careful handling due to size. Active and curious personalities.' },
    { name: 'Flemish Giant', description: 'Gentle giants of the rabbit world. Calm and docile temperament. Require more space due to size. Great with children. Long-lived companions.' },
    { name: 'Rex', description: 'Known for their unique velvety fur. Calm and friendly temperament. Require minimal grooming. Great for families. Adaptable to various living situations.' },
    { name: 'Angora', description: 'Long-haired rabbits requiring regular grooming. Gentle and calm personalities. Need daily brushing to prevent matting. Beautiful, fluffy appearance.' },
    { name: 'Lionhead', description: 'Small rabbits with distinctive mane-like fur around their heads. Friendly and social. Require regular grooming. Great for families and first-time owners.' }
  ]
};

// Get breeds by type
router.get('/:type', (req, res) => {
  const { type } = req.params;
  const typeBreeds = breeds[type] || [];
  res.json(typeBreeds);
});

// Get all breeds
router.get('/', (req, res) => {
  res.json(breeds);
});

module.exports = router;

