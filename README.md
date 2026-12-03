## Lang-Worker
Simple experiment/scaffolding for running other programming languages (python) directly in the web browser in webworker threads.

### Simple Python (no libraries)
```js
const pythonWorker = new LangWorker('python');
const res = await pythonWorker.runCode('sum(range(1, n + 1))', { n: 10 });
console.log(res); // "55"
```

### Passing Data to Pandas (Pivot Table)
```js
const pandasWorker = new LangWorker('python', {
  packages: ['pandas']
});

const rows = [
  { region: 'East', product: 'Apple', sales: 10 },
  { region: 'East', product: 'Banana', sales: 5 },
  { region: 'West', product: 'Apple', sales: 8 },
  { region: 'East', product: 'Apple', sales: 4 },
];

const pivotJson = await pandasWorker.runCode(`
import pandas as pd

df = pd.DataFrame(rows)
df.pivot_table(index='region', columns='product', values='sales', aggfunc='sum', fill_value=0).to_json()
`, { rows });

console.log(JSON.parse(pivotJson));
```


### Building
```
npm run build
```


### Run example
Available on `http://localhost:5173`
```
npm run develop
```
