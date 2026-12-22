import { SelectOptionData } from '@controls/select';

import { Category } from '@modules/categories';

export function transformCategoriesToSelectOptions(
  items: Pick<Category, 'code' | 'name'>[] = []
): SelectOptionData[] {
  return (items || []).map((item) => ({
    value: item.code,
    label: item.code,
    description: item.name,
  }));
}
