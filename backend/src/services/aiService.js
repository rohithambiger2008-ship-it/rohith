import OpenAI from 'openai';
import config from '../config/env.js';

const openai = new OpenAI({
  apiKey: config.openai.apiKey,
});

const contentCache = new Map();

const generatePrompt = (type, data) => {
  const { businessName, category, city, userInput } = data;

  const prompts = {
    tagline: `Generate a catchy, professional tagline for a ${category} called "${businessName}" located in ${city}. Keep it short (3-6 words), memorable, and professional. Return only the tagline without quotes.`,

    aboutUs: `Write a compelling "About Us" section (2-3 paragraphs) for a ${category} business called "${businessName}" in ${city}. ${userInput ? `Additional context from the owner: ${userInput}` : ''} Make it professional, welcoming, and focused on customer experience. Return only the text without any formatting.`,

    description: `Write a concise business description (2-3 sentences) for a ${category} called "${businessName}" in ${city}. Highlight what makes them unique and why customers should choose them. Return only the description.`,

    socialBio: `Write a social media bio (max 150 characters) for a ${category} business called "${businessName}" in ${city}. Include location and key offering. Return only the bio.`,
  };

  return prompts[type] || prompts.description;
};

const generateContent = async (type, data) => {
  const cacheKey = `${type}_${data.businessName}_${data.category}`;
  
  if (contentCache.has(cacheKey)) {
    const cached = contentCache.get(cacheKey);
    if (Date.now() - cached.timestamp < 24 * 60 * 60 * 1000) {
      return cached.content;
    }
  }

  if (!config.openai.apiKey) {
    return generateFallbackContent(type, data);
  }

  try {
    const prompt = generatePrompt(type, data);
    
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are a professional copywriter specializing in creating compelling content for small businesses.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 200,
      temperature: 0.7,
    });

    const content = response.choices[0].message.content.trim();
    
    contentCache.set(cacheKey, {
      content,
      timestamp: Date.now()
    });

    return content;
  } catch (error) {
    console.error('OpenAI API error:', error);
    return generateFallbackContent(type, data);
  }
};

const generateFallbackContent = (type, data) => {
  const { businessName, category, city } = data;

  const fallbacks = {
    tagline: `${businessName} - Excellence in ${category}`,
    aboutUs: `Welcome to ${businessName}, your premier ${category.toLowerCase()} destination in ${city}. We are committed to providing exceptional service and creating memorable experiences for our valued customers. Our team of dedicated professionals works tirelessly to ensure your complete satisfaction.`,
    description: `${businessName} is a trusted ${category.toLowerCase()} business serving the ${city} community with quality services and exceptional customer care.`,
    socialBio: `${businessName} - ${category} in ${city}. Quality service guaranteed.`,
  };

  return fallbacks[type] || fallbacks.description;
};

export const aiService = {
  async generateTagline(businessName, category, city) {
    return generateContent('tagline', { businessName, category, city });
  },

  async generateAboutUs(businessName, category, city, userInput = '') {
    return generateContent('aboutUs', { businessName, category, city, userInput });
  },

  async generateDescription(businessName, category, city) {
    return generateContent('description', { businessName, category, city });
  },

  async generateSocialBio(businessName, category, city) {
    return generateContent('socialBio', { businessName, category, city });
  },

  async generateAllContent(businessName, category, city, userInput = '') {
    const [tagline, aboutUs, description] = await Promise.all([
      this.generateTagline(businessName, category, city),
      this.generateAboutUs(businessName, category, city, userInput),
      this.generateDescription(businessName, category, city),
    ]);

    return { tagline, aboutUs, description };
  },
};

export default aiService;
