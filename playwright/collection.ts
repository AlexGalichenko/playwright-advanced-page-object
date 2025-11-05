import { Locator } from '@playwright/test';

export type ItemClass<T> = new (...args: unknown[]) => T;

interface FilterOptions {
    has?: Locator;
    hasNot?: Locator;
    hasNotText?: string | RegExp;
    hasText?: string | RegExp;
}

class Collection<T> {
    constructor(
        public locator: Locator,
        public itemClass: ItemClass<T>,
    ) {}

    /**
     * This method narrows existing locator according to the options, for example filters by text and return instance of provided class
     *
     * **Usage**
     *
     * ```ts
     * class Row extends Component {
     *    checkbox = this.baseLocator.locator('input[type=checkbox]')
     * }
     * const rows = collection(page.locator('tr'), Row);
     * // ...
     * await rows
     *     .filter({ hasText: 'text in column 1' })
     *     .first()
     *     .checkbox
     *     .click();
     * ```
     * @param {FilterOptions} options
     */
    filter(options: FilterOptions): Collection<T> {
        return new Collection(this.locator.filter(options), this.itemClass);
    }

    /**
     * This method narrows existing locator according to the options and returns first entry, for example filters by text and return instance of provided class
     *
     * **Usage**
     *
     * ```ts
     * class Row extends Component {
     *    checkbox = this.baseLocator.locator('input[type=checkbox]')
     * }
     * const rows = collection(page.locator('tr'), Row);
     * // ...
     * await rows
     *     .find({ hasText: 'text in column 1' })
     *     .checkbox
     *     .click();
     * ```
     * @param {FilterOptions} options
     */
    find(options: FilterOptions): T {
        return new this.itemClass(this.locator.filter(options).first());
    }

    /**
     * Returns locator to the n-th matching element. It's zero based, `nth(0)` selects the first element.
     *
     * **Usage**
     *
     * ```ts
     * class Row extends Component {
     *    checkbox = this.baseLocator.locator('input[type=checkbox]')
     * }
     * const rows = collection(page.locator('tr'), Row);
     * // ...
     * await rows
     *     .nth(1)
     *     .checkbox
     *     .click();
     * ```
     *
     * @param index
     */
    nth(index: number): T {
        return new this.itemClass(this.locator.nth(index));
    }

    /**
     * Returns locator to the first matching element.
     * **Usage**
     *
     * ```ts
     * class Row extends Component {
     *    checkbox = this.baseLocator.locator('input[type=checkbox]')
     * }
     * const rows = collection(page.locator('tr'), Row);
     * // ...
     * await rows
     *     .first()
     *     .checkbox
     *     .click();
     * ```
     */
    first(): T {
        return new this.itemClass(this.locator.first());
    }

    /**
     * Returns locator to the last matching element.
     * **Usage**
     *
     * ```ts
     * class Row extends Component {
     *    checkbox = this.baseLocator.locator('input[type=checkbox]')
     * }
     * const rows = collection(page.locator('tr'), Row);
     * // ...
     * await rows
     *     .last()
     *     .checkbox
     *     .click();
     * ```
     */
    last(): T {
        return new this.itemClass(this.locator.last());
    }

    count(): Promise<number> {
        return this.locator.count();
    }

    /**
     * This method narrows existing locator by provided predicate
     *
     * **Usage**
     *
     * ```ts
     * class Row extends Component {
     *    checkbox = this.baseLocator.locator('input[type=checkbox]')
     * }
     * const rows = collection(page.locator('tr'), Row);
     * // ...
     * await rows
     *     .locate(locator => locator.filter({ hasText: 'text in column 1' }).filter({ hasText: 'another text in column 1' }))
     *     .checkbox
     *     .click();
     * ```
     * @param {FilterOptions} options
     */
    locate(predicate: (locator: Locator) => Locator): T {
        return new this.itemClass(predicate(this.locator));
    }

    /**
     * Returns locator to the collection itself
     *
     * **Usage**
     * ```ts
     * class Row extend Component {
     *   checkbox = this.baseLocator.locator('input[type=checkbox]')
     * }
     * const rows = collection(page.locator('tr'), Row);
     * const rowLocators = await rows.all();
     * for (const rowLocator of rowLocators) {
     *   await rowLocator.checkbox.click();
     * }
     *
     */
    async all(): Promise<T[]> {
        const locators = await this.locator.all();
        return locators.map((locator) => new this.itemClass(locator));
    }
}

/**
 * Declare collection of compoennts
 * @param locator - locator describing collection of components
 * @param itemClass - class describing single element of collection
 * @example
 * class Table extends Component {
 *  rows = collection(this.baseLocator.locator('tr'), Row);
 * }
 *
 * class Row extends Component {
 *  checkbox = this.baseLocator.locator('input[type=checkbox]')
 * }
 *
 * await table.rows.nth(0).checkbox.click();
 */
export function collection<T>(locator: Locator, itemClass: ItemClass<T>) {
    return new Collection(locator, itemClass);
}
