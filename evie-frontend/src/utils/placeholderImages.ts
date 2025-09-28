// Utility function to generate placeholder images
export const getPlaceholderImage = (width: number = 400, height: number = 300, text?: string) => {
  const encodedText = text ? encodeURIComponent(text) : 'No+Image';
  return `https://via.placeholder.com/${width}x${height}/f3f4f6/6b7280?text=${encodedText}`;
};

// Fallback images for different contexts
export const placeholderImages = {
  product: getPlaceholderImage(400, 300, 'Product Image'),
  hero: getPlaceholderImage(1920, 1080, 'Hero Image'),
  category: getPlaceholderImage(200, 200, 'Category'),
  user: getPlaceholderImage(100, 100, 'User'),
  logo: getPlaceholderImage(150, 50, 'Logo'),
};
