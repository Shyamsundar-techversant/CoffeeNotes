import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import Offers from '../src/modules/Offers';
import { offers } from '../src/models/data/offers';

jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native');
  return { SafeAreaView: View };
});

test('renders every offer title and description from the shared data', () => {
  let renderer: ReactTestRenderer.ReactTestRenderer;

  ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<Offers />);
  });

  const output = JSON.stringify(renderer!.toJSON());

  offers.forEach(offer => {
    expect(output).toContain(offer.title);
    expect(output).toContain(offer.description);
  });
});
