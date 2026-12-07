import { screen } from '@testing-library/react';
import { makeTodo, renderWithStore } from '../../test/utils';
import MetricsPage from './MetricsPage';

it('shows completed, open and average duration', () => {
  const day = 24 * 60 * 60 * 1000;
  renderWithStore(<MetricsPage />, [
    makeTodo({ completed: true, createdAt: 0, completedAt: day }),
    makeTodo(),
    makeTodo(),
  ]);
  expect(screen.getByLabelText('Tasks completed')).toHaveTextContent('1');
  expect(screen.getByLabelText('Open tasks')).toHaveTextContent('2');
  expect(screen.getByLabelText('Avg. completion time')).toHaveTextContent('1d');
});
