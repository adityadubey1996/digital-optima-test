/**
 * Transforms an array of SKU data to extract labels in a specific order
 * @param {Array<Array<Object>>} data - The input array of SKU data
 * @returns {Array<string>} - Array of labels in the specified order
 */
export function generateSKULabels(data: any) {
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

/**
 * Creates an abbreviation from a person's name (first letter of first and last name)
 * @param name - The full name string
 * @returns Two-letter abbreviation or 'N/A' if invalid
 */
export function getNameAbbreviation(name: string): string {
    if (!name) return 'N/A'
    try {
        const nameParts = name.split(' ')
        if (nameParts.length < 2) return nameParts[0]?.[0] || 'N/A'
        return nameParts[0][0] + nameParts[1][0]
    } catch (error) {
        return 'N/A'
    }
} 