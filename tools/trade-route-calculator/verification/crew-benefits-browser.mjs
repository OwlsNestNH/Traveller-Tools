import assert from 'node:assert/strict';

export async function verifyCrewBenefits(page,{click,openExpense,read}){
 const before=await read(),bank=BigInt(before.bank),modal=page.locator('#modal');
 const crew=page.locator('#expense-panel section[aria-label="Crew benefit roster"]');
 const rate=page.locator('#expense-form [name="benefitPercent"]');
 const fund=page.locator('#expense-form [name="benefitEnabled"]');
 const pay=page.locator('#expense-panel [data-action="expense-pay"]');
 async function add(name,pay){
  await click('expense-crew-add');
  await modal.locator('[name="crewName"]').fill(name);
  await modal.locator('[name="crewMonthly"]').fill(pay);
  await modal.locator('#modal-submit').click();
  await modal.waitFor({state:'hidden'});
  await crew.getByRole('row').filter({hasText:name}).waitFor();
 }
 async function departure(name,outcome){
  const row=crew.getByRole('row').filter({hasText:name});
  await row.getByRole('button',{name:outcome,exact:true}).click();
  await modal.locator('#modal-submit').click();
  await modal.waitFor({state:'hidden'});
 }
 await openExpense('Crew salaries');
 assert.equal(await fund.isChecked(),false);
 assert.equal(await rate.inputValue(),'20');
 await fund.check();assert.equal(await pay.isDisabled(),true);
 await fund.uncheck();
 await add('Test pilot','6000');
 await add('Test engineer','4000');
 await fund.check();
 assert.match(await pay.textContent(),/12,000/);
 await rate.fill('25');assert.match(await pay.textContent(),/12,500/);
 await rate.fill('101');assert.equal(await pay.isDisabled(),true);
 await rate.fill('20');await pay.click();await page.locator('.expense-receipt').waitFor();
 assert.equal((await read()).bank,String(bank-12000n));
 assert.deepEqual((await read()).ship.crewBenefit.members.map(row=>row.balance),['1200','800']);
 await page.reload();await page.locator('.expense-receipt').waitFor();
 await openExpense('Crew salaries');
 assert.equal(await fund.isChecked(),true);
 await departure('Test pilot','Leaves');
 assert.equal((await read()).bank,String(bank-12000n));
 await departure('Test engineer','Dies');
 assert.equal((await read()).bank,String(bank-11200n));
 const settled=await read();
 assert.deepEqual(settled.ship.crewBenefit.members.map(row=>row.status),['left','died']);
 assert.deepEqual(settled.ledger.slice(-2).map(entry=>entry.crewBenefitSettlement.amount),['1200','800']);
 await page.locator('#tabs [data-arg="History"]').click();await click('undo');
 const undone=await read();
 assert.equal(undone.bank,String(bank-12000n));
 assert.equal(undone.ship.crewBenefit.members[1].balance,'800');
 await page.locator('#tabs [data-arg="Accounts"]').click();
 await click('ship-expenses');
 await modal.locator('[name="include-berthing"]').uncheck();
 await modal.locator('[name="include-salary"]').check();
 assert.equal(await modal.locator('[name="benefitEnabled"]').isChecked(),true);
 await modal.locator('[name="benefitPercent"]').fill('25');
 assert.match(await modal.locator('#expense-estimate').textContent(),/Mustering-out benefit \(25%\)/);
 await modal.locator('#modal-submit').click();
 await modal.getByText('Confirm ship expenses',{exact:true}).waitFor();
 assert.match(await modal.locator('#modal-submit').textContent(),/5,000/);
 await modal.locator('#modal-submit').click();
 await modal.waitFor({state:'hidden'});
 const bundled=await read();
 assert.equal(bundled.bank,String(bank-17000n));
 assert.equal(bundled.ship.crewBenefit.members[1].balance,'1800');
 await page.locator('#tabs [data-arg="Overview"]').click();
}
