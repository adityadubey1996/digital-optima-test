/**
 * Transforms an array of SKU data to extract labels in a specific order
 * @param {Array<Array<Object>>} data - The input array of SKU data
 * @returns {Array<string>} - Array of labels in the specified order
 */
function generateSKULabels(data: any) {
  // Define the order of numeric fields that should be at the end
  const numericFieldsOrder = [
    'po_quantity',
    'packed_quantity',
    'quantity_variation',
    'uom_per_carton',
    'carton_quantity'
  ];

  // Get all unique labels from the first item (since all items have same structure)
  const allLabels = data[0].map((item: any) => ({
    label: item.label,
    key: item.key
  }));

  // Separate numeric and non-numeric fields
  const numericLabels = numericFieldsOrder.map(key => 
    allLabels.find((item: any) => item.key === key)?.label
  ).filter(Boolean);

  const nonNumericLabels = allLabels
    .filter((item: any) => !numericFieldsOrder.includes(item.key))
    .map((item: any) => item.label);

  // Combine all labels with numeric fields at the end and add Status
  return [...nonNumericLabels, ...numericLabels, 'Status'];
}

// Export timeline data utilities
export * from './timelineDataUtils';

module.exports = {
  generateSKULabels
}; 