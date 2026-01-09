import OpenAI from 'openai';
import { config } from '../config/env.js';

const openai = config.openai.apiKey ? new OpenAI({
  apiKey: config.openai.apiKey,
}) : null;

export const generateBusinessContent = async (businessName, category, city) => {
  if (!openai) {
    return {
      tagline: `Your trusted ${category.toLowerCase()} in ${city}`,
      aboutUs: `Welcome to ${businessName}, your premier ${category.toLowerCase()} service provider in ${city}. We are dedicated to providing exceptional service to all our customers.`,
      description: `${businessName} is a professional ${category.toLowerCase()} based in ${city}. We offer high-quality services tailored to meet your needs.`,
    };
  }

  try {
    const prompt = `Generate professional business content for a ${category} called "${businessName}" located in ${city}. 
    
    Please provide:
    1. A catchy tagline (max 10 words)
    2. An "About Us" section (2-3 sentences)
    3. A business description (1-2 sentences)
    
    Keep it professional, friendly, and appealing to local customers.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are a professional copywriter specializing in small business marketing content.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 300,
    });

    const content = completion.choices[0].message.content;
    
    const taglineMatch = content.match(/tagline[:\s]+(.+?)(?:\n|$)/i);
    const aboutMatch = content.match(/about us[:\s]+(.+?)(?:\n\n|\n[0-9]|$)/is);
    const descMatch = content.match(/description[:\s]+(.+?)(?:\n|$)/is);

    return {
      tagline: taglineMatch ? taglineMatch[1].replace(/['"]/g, '').trim() : `Your trusted ${category.toLowerCase()} in ${city}`,
      aboutUs: aboutMatch ? aboutMatch[1].trim() : `Welcome to ${businessName}. We provide excellent ${category.toLowerCase()} services in ${city}.`,
      description: descMatch ? descMatch[1].trim() : `${businessName} - Professional ${category.toLowerCase()} services in ${city}.`,
    };
  } catch (error) {
    console.error('AI generation error:', error);
    
    return {
      tagline: `Your trusted ${category.toLowerCase()} in ${city}`,
      aboutUs: `Welcome to ${businessName}, your premier ${category.toLowerCase()} service provider in ${city}. We are dedicated to providing exceptional service to all our customers.`,
      description: `${businessName} is a professional ${category.toLowerCase()} based in ${city}. We offer high-quality services tailored to meet your needs.`,
    };
  }
};

export const generateServiceDescription = async (serviceName, category) => {
  if (!openai) {
    return `Professional ${serviceName} service tailored to your needs.`;
  }

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are a professional copywriter. Generate a single sentence description.',
        },
        {
          role: 'user',
          content: `Write a one-sentence description for a "${serviceName}" service offered by a ${category}.`,
        },
      ],
      temperature: 0.7,
      max_tokens: 50,
    });

    return completion.choices[0].message.content.trim();
  } catch (error) {
    console.error('AI generation error:', error);
    return `Professional ${serviceName} service tailored to your needs.`;
  }
};
