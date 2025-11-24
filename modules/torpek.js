const express = require('express');
const router = express.Router();
const ejs = require('ejs');
const db = require('./db');

router.get('/', (req, res) => {
    req.session.error = '';
    db.query('SELECT * FROM torpek', (err, results) => {
        if (err) {
            console.log(err);
            return
        }
        ejs.renderFile('./views/index.ejs', { results }, (err, html) => {
            if (err) {
                console.log(err);
                return;
            }
            res.send(html);
        });
    });
});

//új törpe - Form
router.get('/new', (req, res) => {
    ejs.renderFile('./views/torpek-new.ejs', {session: req.session}, (err, html) => {
        if (err) {
            console.log(err);
            return;
        }
        req.session.error = '';
        res.send(html);
    });
});

// új törpe - Adatbevitel
router.post('/new', (req, res) => {
    let { nev, klan, magassag, suly, nem} = req.body;

    if (nev == '' || klan == ''  || suly == '' || Number(suly) == 0 || magassag == '' ||Number(magassag) == 0){
        req.session.error = 'Nem adtál meg minden adatot!';
        req.session.severity = 'danger';
        return res.redirect('/new');
    }
    db.query('INSERT INTO torpek (nev, klan, nem, suly, magassag) VALUES (?, ?, ?, ?, ?)', [nev, klan, nem, suly, magassag], (err, results) => {
        if (err){
            req.session.error = 'Hiba történt a mentéskor!';
            req.session.severity = 'danger'
            return res.redirect('/new');
        }
        res.redirect('/')
    })
    return
});

//törpe módosítás form
router.get('/edit/:id', (req, res) => {
    db.query('SELECT * FROM torpek WHERE id=?', [req.params.id], (err, results) => {
        if(err){
            req.session.error = 'Hiba az adatok lekérdezésekor!';
            req.session.severity = 'danger';
            return res.redirect('/edit/'+req.params.id);
        }
        ejs.renderFile('./views/torpek-edit.ejs', {id: req.params.id, session: req.session, data: results[0]}, (err, html) => {
            if (err) {
                console.log(err);
                return;
            }
            req.session.error = '';
            res.send(html);
        });  
    })
   
})

//törpe módosítása

router.post('/edit/:id', (req, res) => {
    let id = req.params.id;
    let { nev, klan, magassag, suly, nem} = req.body;

    if (nev == '' || klan == ''  || suly == '' || Number(suly) == 0 || magassag == '' ||Number(magassag) == 0){
        req.session.error = 'Nem adtál meg minden adatot!';
        req.session.severity = 'danger';
        return res.redirect('/edit/'+id);
    }
    db.query('UPDATE torpek SET nev=?, klan=?, nem=?, suly=?, magassag=? WHERE id =?', [nev, klan, nem, suly, magassag, id], (err, results) => {
        if (err){
            req.session.error = 'Hiba történt a módosításkor!';
            req.session.severity = 'danger'
            return res.redirect('/new');
        }
        res.redirect('/')
    })
    return
});

//törpe törlése form

router.get('/delete/:id', (req, res) => {
    ejs.renderFile('./views/torpek-delete.ejs', {id: req.params.id, session: req.session}, (err, html) => {
        if (err) {
            console.log(err);
            return;
        }
        req.session.error = '';
        res.send(html);
    });
})

//törpe törlése 
router.post('/delete/:id', (req, res) => {
    let id = req.params.id
    db.query('DELETE FROM torpek WHERE id =? ', [id], (err, results) => {
        if (err){
            req.session.error = 'Hiba történt a törléskor!';
            req.session.severity = 'danger'
            return res.redirect('/delete/'+id);
        }
        res.redirect('/')
    })
})

module.exports = router;