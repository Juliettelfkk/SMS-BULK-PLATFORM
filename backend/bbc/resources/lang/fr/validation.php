<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Validation Language Lines
    |--------------------------------------------------------------------------
    |
    | The following language lines contain the default error messages used by
    | the validator class. Some of these rules have multiple versions such
    | as the size rules. Feel free to tweak each of these messages here.
    |
    */

'accepted' => ':attribute doit être accepté.',
'accepted_if' => ':attribute doit être accepté lorsque :other est :value.',
'active_url' => ':attribute n\'est pas une URL valide.',
'after' => ':attribute doit être une date après :date.',
'after_or_equal' => ':attribute doit être une date après ou égale à :date.',
'alpha' => ':attribute doit contenir uniquement des lettres.',
'alpha_dash' => ':attribute doit contenir uniquement des lettres, des chiffres, des tirets et des underscores.',
'alpha_num' => ':attribute doit contenir uniquement des lettres et des chiffres.',
'array' => ':attribute doit être un tableau.',
'ascii' => ':attribute doit contenir uniquement des caractères alphanumériques à un octet et des symboles.',
'before' => ':attribute doit être une date avant :date.',
'before_or_equal' => ':attribute doit être une date avant ou égale à :date.',

  'between' => [
    'array' => ':attribute doit avoir entre :min et :max éléments.',
    'file' => ':attribute doit être entre :min et :max kilooctets.',
    'numeric' => ':attribute doit être entre :min et :max.',
    'string' => ':attribute doit avoir entre :min et :max caractères.',
],
'boolean' => ':attribute doit être vrai ou faux.',
'confirmed' => 'La confirmation de :attribute ne correspond pas.',
'current_password' => 'Le mot de passe est incorrect.',
'date' => ':attribute n\'est pas une date valide.',
'date_equals' => ':attribute doit être une date égale à :date.',
'date_format' => ':attribute ne correspond pas au format :format.',
'decimal' => ':attribute doit avoir :decimal décimales.',
'declined' => ':attribute doit être refusé.',
'declined_if' => ':attribute doit être refusé lorsque :other est :value.',
'different' => ':attribute et :other doivent être différents.',
'digits' => ':attribute doit être constitué de :digits chiffres.',
'digits_between' => ':attribute doit être constitué de entre :min et :max chiffres.',
'dimensions' => ':attribute a des dimensions d\'image invalides.',
'distinct' => ':attribute contient une valeur dupliquée.',
'doesnt_end_with' => ':attribute ne doit pas se terminer par l\'un des éléments suivants : :values.',
'doesnt_start_with' => ':attribute ne doit pas commencer par l\'un des éléments suivants : :values.',
'email' => ':attribute doit être une adresse email valide.',
'ends_with' => ':attribute doit se terminer par l\'un des éléments suivants : :values.',
'enum' => ':attribute sélectionné est invalide.',
'exists' => ':attribute sélectionné est invalide.',
'file' => ':attribute doit être un fichier.',
'filled' => ':attribute doit avoir une valeur.',
'gt' => [
    'array' => ':attribute doit avoir plus de :value éléments.',
    'file' => ':attribute doit être supérieur à :value kilooctets.',
    'numeric' => ':attribute doit être supérieur à :value.',
    'string' => ':attribute doit être supérieur à :value caractères.',
],

   'gte' => [
    'array' => ':attribute doit avoir :value éléments ou plus.',
    'file' => ':attribute doit être supérieur ou égal à :value kilooctets.',
    'numeric' => ':attribute doit être supérieur ou égal à :value.',
    'string' => ':attribute doit être supérieur ou égal à :value caractères.',
],
'image' => ':attribute doit être une image.',
'in' => 'Le :attribute sélectionné est invalide.',
'in_array' => 'Le champ :attribute n\'existe pas dans :other.',
'integer' => ':attribute doit être un entier.',
'ip' => ':attribute doit être une adresse IP valide.',
'ipv4' => ':attribute doit être une adresse IPv4 valide.',
'ipv6' => ':attribute doit être une adresse IPv6 valide.',
'json' => ':attribute doit être une chaîne JSON valide.',
'lowercase' => ':attribute doit être en minuscules.',
'lt' => [
    'array' => ':attribute doit avoir moins de :value éléments.',
    'file' => ':attribute doit être inférieur à :value kilooctets.',
    'numeric' => ':attribute doit être inférieur à :value.',
    'string' => ':attribute doit être inférieur à :value caractères.',
],
'lte' => [
    'array' => ':attribute ne doit pas avoir plus de :value éléments.',
    'file' => ':attribute doit être inférieur ou égal à :value kilooctets.',
    'numeric' => ':attribute doit être inférieur ou égal à :value.',
    'string' => ':attribute doit être inférieur ou égal à :value caractères.',
],
'mac_address' => ':attribute doit être une adresse MAC valide.',
'max' => [
    'array' => ':attribute ne doit pas avoir plus de :max éléments.',
    'file' => ':attribute ne doit pas être supérieur à :max kilooctets.',
    'numeric' => ':attribute ne doit pas être supérieur à :max.',
    'string' => ':attribute ne doit pas être supérieur à :max caractères.',
],
'max_digits' => ':attribute ne doit pas avoir plus de :max chiffres.',
'mimes' => ':attribute doit être un fichier de type :values.',
'mimetypes' => ':attribute doit être un fichier de type :values.',
'min' => [
    'array' => ':attribute doit avoir au moins :min éléments.',
    'file' => ':attribute doit être d\'au moins :min kilooctets.',
    'numeric' => ':attribute doit être d\'au moins :min.',
    'string' => ':attribute doit être d\'au moins :min caractères.',
],
'min_digits' => ':attribute doit avoir au moins :min chiffres.',
'missing' => 'Le champ :attribute doit être manquant.',
'missing_if' => 'Le champ :attribute doit être manquant lorsque :other est :value.',
'missing_unless' => 'Le champ :attribute doit être manquant sauf si :other est :value.',
'missing_with' => 'Le champ :attribute doit être manquant lorsque :values est présent.',
'missing_with_all' => 'Le champ :attribute doit être manquant lorsque :values sont présents.',
'multiple_of' => ':attribute doit être un multiple de :value.',
'not_in' => 'Le :attribute sélectionné est invalide.',
'not_regex' => 'Le format de :attribute est invalide.',
'numeric' => ':attribute doit être un nombre.',
'password' => [
    'letters' => ':attribute doit contenir au moins une lettre.',
    'mixed' => ':attribute doit contenir au moins une lettre majuscule et une lettre minuscule.',
    'numbers' => ':attribute doit contenir au moins un chiffre.',
    'symbols' => ':attribute doit contenir au moins un symbole.',
    'uncompromised' => ':attribute donné a déjà été trouvé dans une fuite de données. Veuillez choisir un autre :attribute.',
],
'present' => 'Le champ :attribute doit être présent.',
'prohibited' => 'Le champ :attribute est interdit.',
'prohibited_if' => 'Le champ :attribute est interdit lorsque :other est :value.',
'prohibited_unless' => 'Le champ :attribute est interdit sauf si :other est dans :values.',
'prohibits' => 'Le champ :attribute interdit la présence de :other.',
'regex' => 'Le format de :attribute est invalide.',
'required' => 'Le champ :attribute est requis.',
'required_array_keys' => 'Le champ :attribute doit contenir des entrées pour :values.',
'required_if' => 'Le champ :attribute est requis lorsque :other est :value.',
'required_if_accepted' => 'Le champ :attribute est requis lorsque :other est accepté.',
'required_unless' => 'Le champ :attribute est requis sauf si :other est dans :values.',
'required_with' => 'Le champ :attribute est requis lorsque :values est présent.',
'required_with_all' => 'Le champ :attribute est requis lorsque :values sont présents.',
'required_without' => 'Le champ :attribute est requis lorsque :values n\'est pas présent.',
'required_without_all' => 'Le champ :attribute est requis lorsque aucun des :values n\'est présent.',
'same' => ':attribute et :other doivent correspondre.',
'size' => [
    'array' => ':attribute doit contenir :size éléments.',
    'file' => ':attribute doit être de :size kilooctets.',
    'numeric' => ':attribute doit être de :size.',
    'string' => ':attribute doit être de :size caractères.',
],
'starts_with' => ':attribute doit commencer par l\'un des éléments suivants : :values.',
'string' => ':attribute doit être une chaîne.',
'timezone' => ':attribute doit être un fuseau horaire valide.',
'unique' => ':attribute a déjà été pris.',
'uploaded' => ':attribute a échoué à télécharger.',
'uppercase' => ':attribute doit être en majuscules.',
'url' => ':attribute doit être une URL valide.',
'ulid' => ':attribute doit être un ULID valide.',
'uuid' => ':attribute doit être un UUID valide.',

    /*
    |--------------------------------------------------------------------------
    | Custom Validation Language Lines
    |--------------------------------------------------------------------------
    |
    | Here you may specify custom validation messages for attributes using the
    | convention "attribute.rule" to name the lines. This makes it quick to
    | specify a specific custom language line for a given attribute rule.
    |
    */

    'custom' => [
        'attribute-name' => [
            'rule-name' => 'custom-message',
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Custom Validation Attributes
    |--------------------------------------------------------------------------
    |
    | The following language lines are used to swap our attribute placeholder
    | with something more reader friendly such as "E-Mail Address" instead
    | of "email". This simply helps us make our message more expressive.
    |
    */

    'attributes' => [],

];
