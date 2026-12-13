# AI lab methods

Both interactive experiments compute their outputs in the browser using fixed, authored example data. They illustrate techniques related to predictive maintenance and document retrieval. They do not use the showcased projects' training data or deployed services.

## Signal classifier

A five-nearest-neighbors classifier compares an input with 30 synthetic labeled examples. Temperature and vibration differences are divided by their respective slider ranges (80 °C and 10 mm/s) before Euclidean distance is computed. The majority class wins. If two classes receive the same vote count, the closest neighbor from either class breaks the tie. The plotted lines connect the selected point to the five examples used for prediction.

## Evidence retrieval

The corpus contains four fictional passages. Lowercasing, alphanumeric tokenization and stop-word removal precede indexing. Each document includes its title and body. A term's weight is its count multiplied by one plus the logarithm of (1 + document count) divided by (1 + document frequency), with the logarithm applied to the whole ratio. L2 normalization turns the document-query dot product into cosine similarity. The interface quotes the highest-scoring passage. Queries with zero overlap yield an explicit empty state. The displayed score measures lexical similarity.
