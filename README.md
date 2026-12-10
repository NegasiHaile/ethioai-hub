# EthioAI Hub

A website that lists AI datasets and models for Ethiopian languages, such as Amharic, Tigrinya, Afaan Oromo, Somali and Ge'ez, so people can find what already exists in one place.

You can:

- Search by name, language, task or author.
- Filter by type, language, task and year.
- Sort by newest, most popular or name.
- Open any entry to see a short overview and links to the source.

## Run it on your computer

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000/ethioai-hub in your browser.

## Add a dataset or model

Every entry is stored in one file: [`src/data/resources.json`](src/data/resources.json).

1. Copy an existing entry and change the details.
2. Check that every link opens and the information matches the original source.
3. Open a pull request.

Not comfortable editing the file? [Open an issue](https://github.com/NegasiHaile/ethioai-hub/issues/new) with a link to the dataset or model, and we will add it.

### What an entry looks like

```json
{
  "id": "horn-asr",
  "name": "HornASR (Horn of Africa ASR Benchmark)",
  "type": "benchmark",
  "summary": "Speech recognition test set for Amharic, Afaan Oromo, Somali and Tigrinya.",
  "languages": ["Amharic", "Afaan Oromo", "Somali", "Tigrinya"],
  "modality": "speech",
  "tasks": ["Speech Recognition", "Evaluation"],
  "organization": "Lesan AI",
  "year": 2026,
  "license": "CC-BY-SA-4.0",
  "links": [
    { "label": "Hugging Face", "url": "https://huggingface.co/datasets/LesanAI/Horn-ASR", "kind": "huggingface" }
  ]
}
```

- **id**: a short unique name, used in the page address.
- **type**: `dataset`, `model`, `benchmark` (a dataset used for testing) or `tool`.
- **summary**: one or two sentences in plain words.
- **languages** and **tasks**: use the names already used in the file, so filters stay tidy.
- **modality**: `text`, `speech`, `vision`, `multimodal` or `tabular`.
- **links**: where to find it. `kind` is `huggingface`, `github`, `paper`, `zenodo`, `website` or `other`.

Optional fields such as `description`, `authors`, `size`, `date` and `featured` add more detail. Look at other entries for examples.

## Publishing

Changes pushed to the `master` branch are published to GitHub Pages automatically.
