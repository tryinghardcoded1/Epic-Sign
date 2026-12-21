import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createEmptyQuoteDraft,
  filterRelevantProjectFields,
  parseQuoteQueryContext,
  validateQuoteStep,
} from './quoteDraft';
import { PORTFOLIO_PROJECTS, TOTAL_PORTFOLIO_VIEWS } from '../data/portfolioData';
import { SERVICES_DATA } from '../data/servicesData';
import { PRODUCTS_DATA, SERVICE_AREAS_DATA } from '../data/productsAndAreasData';
import { INDUSTRIES_DATA } from '../data/industriesData';
import { VISITOR_ROUTES } from '../data/routes';

test('reference catalog counts match 40 visitor routes, 47 projects, 54 views, 120 FAQs', () => {
  assert.equal(VISITOR_ROUTES.length, 40);
  assert.equal(PORTFOLIO_PROJECTS.length, 47);
  assert.equal(TOTAL_PORTFOLIO_VIEWS, 54);
  const faqCount =
    SERVICES_DATA.reduce((n, s) => n + s.faqs.length, 0) +
    PRODUCTS_DATA.reduce((n, p) => n + p.faqs.length, 0) +
    INDUSTRIES_DATA.reduce((n, i) => n + i.faqs.length, 0) +
    SERVICE_AREAS_DATA.reduce((n, a) => n + a.faqs.length, 0);
  assert.equal(faqCount, 120);
});

test('parseQuoteQueryContext allows combined params and service=not-sure while rejecting invalid slugs', () => {
  const combined = parseQuoteQueryContext('?service=channel-letters&industry=restaurants-cafes');
  assert.equal(combined.service, 'channel-letters');
  assert.equal(combined.industry, 'restaurants-cafes');
  const notSure = parseQuoteQueryContext('?service=not-sure');
  assert.equal(notSure.service, 'not-sure');
  const invalid = parseQuoteQueryContext('?service=fake-service&industry=unknown&product=nope');
  assert.equal(invalid.hasAnyContext, false);
});

test('validateQuoteStep enforces minimum fields without blocking unknown dimensions/dates', () => {
  const draft = createEmptyQuoteDraft({ service: 'storefront-signs' });
  assert.equal(Object.keys(validateQuoteStep(1, draft)).length, 0);
  assert.ok(validateQuoteStep(2, draft).description);

  draft.project.description = 'New aluminum storefront panel above door';
  assert.equal(Object.keys(validateQuoteStep(2, draft)).length, 0);

  assert.ok(validateQuoteStep(3, draft).name);
  draft.contact.name = 'Jordan Rivera';
  assert.ok(validateQuoteStep(3, draft).email);
  draft.contact.phone = '718-555-0192';
  assert.equal(Object.keys(validateQuoteStep(3, draft)).length, 0);
  draft.contact.email = 'not-an-email';
  assert.ok(validateQuoteStep(3, draft).email);
});

test('filterRelevantProjectFields suppresses stale hidden answers', () => {
  const draft = createEmptyQuoteDraft({ service: 'window-graphics' });
  draft.project.description = 'Storefront glass graphics';
  draft.project.vehicleYear = '2024';
  draft.project.paneCount = '4';
  const filtered = filterRelevantProjectFields('window-graphics', draft.project);
  assert.equal(filtered.paneCount, '4');
  assert.equal('vehicleYear' in filtered, false);
});
