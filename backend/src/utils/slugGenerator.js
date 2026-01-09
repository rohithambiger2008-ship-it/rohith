export const generateSlug = (businessName, city) => {
  const cleanName = businessName
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
  
  const cleanCity = city
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
  
  return `${cleanName}-${cleanCity}`;
};

export const generateUniqueSlug = async (businessName, city, queryFn) => {
  let slug = generateSlug(businessName, city);
  let counter = 1;
  let isUnique = false;
  
  while (!isUnique) {
    const result = await queryFn(slug);
    
    if (result.rows.length === 0) {
      isUnique = true;
    } else {
      slug = `${generateSlug(businessName, city)}-${counter}`;
      counter++;
    }
  }
  
  return slug;
};

export const generateWhatsAppLink = (phone, serviceName, price) => {
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  const message = `Hi! I want to book ${serviceName} for ₹${price}`;
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
};
