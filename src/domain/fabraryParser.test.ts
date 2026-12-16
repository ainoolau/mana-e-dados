import { describe, expect, it } from 'vitest';
import {
  buildCanonicalFabraryUrl,
  countParsedFabrarySections,
  extractFabraryDeckId,
  parseFabraryDeckText,
  parseFabraryMetaDescription,
} from './fabraryParser';

describe('fabraryParser', () => {
  describe('extractFabraryDeckId', () => {
    it('extracts deck ID from valid Fabrary HTTPS URLs', () => {
      expect(
        extractFabraryDeckId('https://fabrary.net/decks/01J9ABC123XYZ_45-6'),
      ).toBe('01J9ABC123XYZ_45-6');
      expect(
        extractFabraryDeckId('  https://www.fabrary.net/decks/01J9ABC123XYZ?tab=cards#top  '),
      ).toBe('01J9ABC123XYZ');
      expect(buildCanonicalFabraryUrl('01J9ABC123XYZ')).toBe(
        'https://fabrary.net/decks/01J9ABC123XYZ',
      );
    });

    it('rejects non-fabrary domains, http, credentials, ports, and SSRF attempts', () => {
      expect(extractFabraryDeckId('http://fabrary.net/decks/01J9ABC123XYZ')).toBeNull();
      expect(extractFabraryDeckId('https://evil.com/decks/01J9ABC123XYZ')).toBeNull();
      expect(
        extractFabraryDeckId('https://fabrary.net.evil.com/decks/01J9ABC123XYZ'),
      ).toBeNull();
      expect(
        extractFabraryDeckId('https://evil.com/https://fabrary.net/decks/01J9ABC123XYZ'),
      ).toBeNull();
      expect(
        extractFabraryDeckId('https://user@fabrary.net/decks/01J9ABC123XYZ'),
      ).toBeNull();
      expect(
        extractFabraryDeckId('https://fabrary.net:8443/decks/01J9ABC123XYZ'),
      ).toBeNull();
      expect(extractFabraryDeckId('https://fabrary.net/cards/01J9ABC123XYZ')).toBeNull();
      expect(extractFabraryDeckId('https://fabrary.net/decks/abc')).toBeNull();
      expect(extractFabraryDeckId('')).toBeNull();
    });
  });

  describe('parseFabraryMetaDescription', () => {
    it('parses Classic Constructed hero and format from Fabrary og:description', () => {
      const result = parseFabraryMetaDescription(
        'Classic Constructed Aurora, Legacy of Tempest deck by Atomica | Build and play Flesh and Blood decks on Fabrary',
      );
      expect(result).toEqual({
        format: 'cc',
        heroName: 'Aurora, Legacy of Tempest',
      });
    });

    it('parses Blitz hero and format from og:description', () => {
      const result = parseFabraryMetaDescription(
        'Blitz Ira, Crimson Haze deck by Illy | Fabrary',
      );
      expect(result).toEqual({
        format: 'blitz',
        heroName: 'Ira, Crimson Haze',
      });
    });

    it('handles empty or missing hero descriptions gracefully', () => {
      expect(parseFabraryMetaDescription('')).toEqual({});
      expect(parseFabraryMetaDescription('Classic Constructed deck by Player')).toEqual({
        format: 'cc',
      });
    });
  });

  describe('parseFabraryDeckText', () => {
    it('parses headers, sections, color pitches, numeric pitches, and merges duplicates', () => {
      const raw = `
Name: Aurora Tempest
Hero: Aurora, Legacy of Tempest
Format: Classic Constructed
URL: https://fabrary.net/decks/01J9ABC123XYZ

Arena cards
1x Crown of Seeds
1x Star Fall
1 Aurora, Legacy of Tempest

Deck cards
3x Arc Lightning (yellow)
3 Arc Lightning (2)
3x Command and Conquer (red)
2 Sink Below (blue)
1x Tome of Harvest (3)

Inventory
2x Warmonger's Diplomacy (blue)
1x Nullrune Boots
      `;

      const parsed = parseFabraryDeckText(raw);
      expect(parsed.name).toBe('Aurora Tempest');
      expect(parsed.format).toBe('cc');
      expect(parsed.heroName).toBe('Aurora, Legacy of Tempest');
      expect(parsed.sourceUrl).toBe('https://fabrary.net/decks/01J9ABC123XYZ');

      expect(parsed.cards).toEqual([
        { name: 'Crown of Seeds', pitch: null, quantity: 1, section: 'equipment' },
        { name: 'Star Fall', pitch: null, quantity: 1, section: 'equipment' },
        { name: 'Aurora, Legacy of Tempest', pitch: null, quantity: 1, section: 'hero' },
        { name: 'Arc Lightning', pitch: 2, quantity: 6, section: 'mainDeck' },
        { name: 'Command and Conquer', pitch: 1, quantity: 3, section: 'mainDeck' },
        { name: 'Sink Below', pitch: 3, quantity: 2, section: 'mainDeck' },
        { name: 'Tome of Harvest', pitch: 3, quantity: 1, section: 'mainDeck' },
        { name: "Warmonger's Diplomacy", pitch: 3, quantity: 2, section: 'sideboard' },
        { name: 'Nullrune Boots', pitch: null, quantity: 1, section: 'sideboard' },
      ]);

      expect(countParsedFabrarySections(parsed)).toEqual({
        hero: 1,
        equipment: 2,
        mainDeck: 12,
        sideboard: 3,
        total: 18,
      });
    });

    it('adds hero card from Hero: header when hero is not listed in Arena cards and defaults unsectioned cards to mainDeck', () => {
      const raw = `
Name: Katsu Blitz
Hero: Katsu
Format: Blitz

2x Surging Strike (1)
2x Whelming Gustwave (blue)
      `;

      const parsed = parseFabraryDeckText(raw);
      expect(parsed.format).toBe('blitz');
      expect(parsed.cards).toEqual([
        { name: 'Katsu', pitch: null, quantity: 1, section: 'hero' },
        { name: 'Surging Strike', pitch: 1, quantity: 2, section: 'mainDeck' },
        { name: 'Whelming Gustwave', pitch: 3, quantity: 2, section: 'mainDeck' },
      ]);
    });

    it('supports Weapons, Equipment, Main Deck, and Sideboard headings with counts', () => {
      const raw = `
Weapons (1)
1x Harmonized Kodachi

Equipment (2)
1x Mask of Momentum
1x Breaking Scales

Main Deck (3)
3x Enlightened Strike (red)

Sideboard (2)
2x Oasis Respite (1)
      `;

      const parsed = parseFabraryDeckText(raw);
      expect(parsed.cards).toEqual([
        { name: 'Harmonized Kodachi', pitch: null, quantity: 1, section: 'equipment' },
        { name: 'Mask of Momentum', pitch: null, quantity: 1, section: 'equipment' },
        { name: 'Breaking Scales', pitch: null, quantity: 1, section: 'equipment' },
        { name: 'Enlightened Strike', pitch: 1, quantity: 3, section: 'mainDeck' },
        { name: 'Oasis Respite', pitch: 1, quantity: 2, section: 'sideboard' },
      ]);
    });
  });
});
