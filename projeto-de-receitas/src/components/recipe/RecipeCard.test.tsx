import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RecipeCard } from './RecipeCard';
import { useFavoriteStore } from '../../store/useFavoriteStore';
import { makeSummary, renderWithProviders } from '../../test/utils';

describe('RecipeCard', () => {
  it('mostra nome, categoria e link para a página da receita', () => {
    renderWithProviders(<RecipeCard recipe={makeSummary()} />);
    expect(screen.getByRole('link', { name: /Spicy Arrabiata Penne/ })).toHaveAttribute('href', '/recipe/1');
    expect(screen.getByText('Vegetarian')).toBeInTheDocument();
    expect(screen.getByText('Italian')).toBeInTheDocument();
  });

  it('funciona com resumo sem categoria/área (resultado de filter.php)', () => {
    renderWithProviders(<RecipeCard recipe={makeSummary({ category: undefined, area: undefined, tags: undefined })} />);
    expect(screen.getByText('Spicy Arrabiata Penne')).toBeInTheDocument();
  });

  it('favorita e desfavorita sem navegar', async () => {
    useFavoriteStore.setState({ favorites: [] });
    renderWithProviders(<RecipeCard recipe={makeSummary()} />);
    await userEvent.click(screen.getByRole('button', { name: /adicionar .* aos favoritos/i }));
    expect(useFavoriteStore.getState().favorites).toHaveLength(1);
    await userEvent.click(screen.getByRole('button', { name: /remover .* dos favoritos/i }));
    expect(useFavoriteStore.getState().favorites).toHaveLength(0);
  });
});
