/*!
* TableSorter QUnit Testing - mark widget
*/
/*jshint unused: false */

jQuery(function($){
	QUnit.module('Widget mark', {
		beforeEach: function() {
			this.ts = $.tablesorter;
			this.$table = $('#testblock').html('<table class="tablesorter">' +
				'<thead><tr><th>Name</th><th>Notes</th></tr></thead>' +
				'<tbody>' +
					'<tr><td>apple</td><td>red fruit</td></tr>' +
					'<tr class="tablesorter-childRow"><td colspan="2">child: apple pie with ' +
						'<table class="nested"><tbody><tr><td>apple nested 1</td><td>apple nested 2</td></tr></tbody></table>' +
					'</td></tr>' +
					'<tr><td>banana</td><td>yellow fruit</td></tr>' +
				'</tbody></table>').find('table.tablesorter');
			this.c = null;
		},
		afterEach: function() {
			$('#testblock').empty();
		}
	});

	// Set the filters, then resolve once the mark widget has updated
	function filter(test, filters, childRows) {
		return new Promise(function(resolve, reject) {
			var timer = setTimeout(function() { reject(new Error('filterEnd not triggered')); }, 5000);
			test.c.widgetOptions.filter_childRows = childRows;
			test.$table.one('filterEnd', function() {
				clearTimeout(timer);
				// the mark widget updates in its own filterEnd handler
				setTimeout(resolve, 0);
			});
			test.ts.setFilters(test.$table, filters, true);
		});
	}

	function init(test, done) {
		// filters can be set once the filter widget is ready
		test.$table.one('filterInit', function() {
			test.c = test.$table[0].config;
			done();
		}).tablesorter({
			widgets: ['filter', 'mark'],
			widgetOptions: {
				filter_childRows: false,
				mark_tsUpdate: 'markUpdate'
			}
		});
	}

	QUnit.test('Mark: column filter does not mark rows of nested tables', function(assert) {
		var test = this,
			done = assert.async();
		init(test, function() {
			// "apple" in column 2 only: the parent rows have no match in column 2,
			// so nothing should be marked; the 2nd cell of the nested table row must not match
			filter(test, ['', 'apple'], true).then(function() {
				assert.equal(test.$table.find('table.nested mark').length, 0, 'no marks in nested table');
				done();
			}, function(err) {
				assert.ok(false, err.message);
				done();
			});
		});
	});

	QUnit.test('Mark: child rows are not marked when the filter does not search them', function(assert) {
		var test = this,
			done = assert.async();
		init(test, function() {
			filter(test, ['apple'], false).then(function() {
				assert.ok(test.$table.find('tbody > tr:not(.tablesorter-childRow) mark').length > 0, 'parent row marked');
				assert.equal(test.$table.find('tr.tablesorter-childRow mark').length, 0, 'child row not marked');
				done();
			}, function(err) {
				assert.ok(false, err.message);
				done();
			});
		});
	});

	QUnit.test('Mark: child rows are marked when the filter searches them', function(assert) {
		var test = this,
			done = assert.async();
		init(test, function() {
			// "pie" is only in the child row; with filter_childRows the parent row matches through it
			filter(test, ['pie'], true).then(function() {
				assert.ok(test.$table.find('tr.tablesorter-childRow mark').length > 0, 'child row marked');
				done();
			}, function(err) {
				assert.ok(false, err.message);
				done();
			});
		});
	});
});
